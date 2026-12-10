import type { NormalizedLogEntry } from '../domain/types/normalized-log-entry';
import type { ParseResult } from '../domain/types/parse-result';
import { normalizeLogLevel } from '../domain/level-normalization';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickLevel(obj: Record<string, unknown>): unknown {
  return obj.level ?? obj.severity ?? obj.logLevel ?? obj.lvl ?? obj.levelName;
}

function pickTimestamp(obj: Record<string, unknown>): Date | null {
  const raw = obj.timestamp ?? obj.time ?? obj['@timestamp'] ?? obj.ts ?? obj.datetime;
  if (raw === null || raw === undefined) return null;
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? null : raw;
  }
  const s = String(raw);
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function pickService(obj: Record<string, unknown>): string | null {
  const raw = obj.service ?? obj.serviceName ?? obj.app ?? obj.application ?? obj.logger;
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  return s.length > 0 ? s : null;
}

function pickMessage(obj: Record<string, unknown>): string {
  const raw = obj.message ?? obj.msg ?? obj.text ?? obj.body;
  if (raw === null || raw === undefined) return '';
  return String(raw);
}

export function parseJsonLinesLog(input: string): ParseResult {
  const entries: NormalizedLogEntry[] = [];
  const errors: ParseResult['errors'] = [];

  if (input.trim().length === 0) {
    errors.push({ index: 0, code: 'EMPTY_INPUT', message: 'Input is empty or contains only whitespace.' });
    return { entries, errors };
  }

  const lines = input.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().length === 0) {
      continue;
    }

    let rec: unknown;
    try {
      rec = JSON.parse(line);
    } catch (err) {
      errors.push({
        index: i,
        code: 'INVALID_JSON',
        message: err instanceof Error ? err.message : 'Invalid JSON line.',
        raw: line,
      });
      continue;
    }

    if (!isRecord(rec)) {
      errors.push({
        index: i,
        code: 'UNPARSEABLE_LINE',
        message: 'JSONL record is not an object.',
        raw: line,
      });
      continue;
    }

    const { level, sourceLevel } = normalizeLogLevel(pickLevel(rec));
    const timestamp = pickTimestamp(rec);
    const service = pickService(rec);
    const message = pickMessage(rec);

    entries.push({
      timestamp,
      level,
      sourceLevel,
      service,
      message,
      metadata: { ...rec },
      raw: line,
    });
  }

  return { entries, errors };
}
