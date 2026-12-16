import type { NormalizedLogEntry } from '../domain/types/normalized-log-entry.js';
import type { ParseResult } from '../domain/types/parse-result.js';
import type { ParseError } from '../domain/types/parse-error.js';
import { normalizeLogLevel } from '../domain/level-normalization.js';
import { finalizeNormalizedEntry } from '../domain/finalize-normalized-entry.js';

/**
 * Very small tolerant parser for plain-text logs (.log/.txt).
 * Strategy (minimal, pragmatic):
 * - Split by newlines.
 * - Try to extract an ISO-ish timestamp at the start if present.
 * - Try to find a level token in the line (DEBUG|INFO|WARN|WARNING|ERROR|ERR|FATAL|CRITICAL|...).
 * - The rest becomes the message (trimmed). If nothing is parsed confidently, treat the whole line as message.
 * - Parsers do NOT normalize levels; they only pass the raw level token to normalizeLogLevel().
 */
export function parsePlainTextLog(input: string): ParseResult {
  const entries: NormalizedLogEntry[] = [];
  const errors: ParseError[] = [];

  if (input.length === 0 || input.trim().length === 0) {
    errors.push({
      index: 0,
      code: 'EMPTY_INPUT',
      message: 'Input is empty or contains only whitespace.',
      raw: input,
    });
    return { entries, errors };
  }

  const lines = input.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];

    if (rawLine.trim().length === 0) {
      // Skip empty lines but do not treat as hard errors (common in log files).
      continue;
    }

    try {
      const entry = parseLine(rawLine, i);
      if (entry.kind === 'entry') {
        entries.push(entry.entry);
      } else {
        errors.push({
          index: i,
          code: entry.code,
          message: entry.message,
          raw: rawLine,
        });
      }
    } catch (err) {
      errors.push({
        index: i,
        code: 'UNPARSEABLE_LINE',
        message: err instanceof Error ? err.message : 'Failed to parse line.',
        raw: rawLine,
      });
    }
  }

  return { entries, errors };
}

const LEVEL_TOKEN_REGEX =
  /\b(DEBUG|TRACE|INFO|INFORMATION|LOG|WARN|WARNING|WRN|ERROR|ERR|ERRO|SEVERE|FATAL|CRITICAL|CRIT|EMERG|EMERGENCY|ALERT|PANIC)\b/i;

const ISO_TIMESTAMP_REGEX = /^(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)/;

type ParseLineResult =
  | { kind: 'entry'; entry: NormalizedLogEntry }
  | { kind: 'error'; code: 'UNPARSEABLE_LINE' | 'INVALID_ENTRY'; message: string };

function parseLine(rawLine: string, _index: number): ParseLineResult {
  let timestamp: Date | null = null;
  let working = rawLine;

  // Try to extract timestamp at the beginning.
  const tsMatch = rawLine.match(ISO_TIMESTAMP_REGEX);
  if (tsMatch) {
    const tsRaw = tsMatch[1];
    const parsed = new Date(tsRaw.replace(' ', 'T'));
    if (!Number.isNaN(parsed.getTime())) {
      timestamp = parsed;
      working = rawLine.slice(tsRaw.length).trimStart();
    }
  }

  // Try to find a level token.
  const levelMatch = working.match(LEVEL_TOKEN_REGEX);
  let sourceLevelRaw: string | null = null;
  let message = working;

  if (levelMatch && levelMatch.index !== undefined) {
    sourceLevelRaw = levelMatch[1];
    // Remove the level token from the message for a cleaner output.
    const before = working.slice(0, levelMatch.index).trim();
    const after = working.slice(levelMatch.index + levelMatch[1].length).trim();
    message = [before, after].filter(Boolean).join(' ').trim();
    if (message.length === 0) {
      message = working.trim();
    }
  } else {
    message = working.trim();
  }

  const { level, sourceLevel } = normalizeLogLevel(sourceLevelRaw);

  const finalized = finalizeNormalizedEntry({
    timestamp,
    level,
    sourceLevel,
    service: null,
    message,
    metadata: {},
    raw: rawLine,
  });

  if (!finalized.ok) {
    return { kind: 'error', code: 'INVALID_ENTRY', message: finalized.message };
  }

  return { kind: 'entry', entry: finalized.entry };
}
