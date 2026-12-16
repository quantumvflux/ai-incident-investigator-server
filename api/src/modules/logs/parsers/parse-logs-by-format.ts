import { parseJsonLog } from './json.parser.js';
import { parseJsonLinesLog } from './jsonl.parser.js';
import { parsePlainTextLog } from './plain-text.parser.js';
import type { LogSourceFormat } from '../domain/enums/log-source-format.js';
import type { ParsingResult } from '../domain/types/parsing-result.js';
import { createParsingResult } from '../domain/parsing-result.js';
import type { ParseError } from '../domain/types/parse-error.js';

/**
 * Parses log input for a known format and returns a result with entries,
 * detailed errors and a summary suitable for processing status/UI.
 */
export function parseLogsByFormat(input: string, format: LogSourceFormat): ParsingResult {
  if (format === 'json') {
    return createParsingResult(input, format, parseJsonLog(input));
  }
  if (format === 'jsonl') {
    return createParsingResult(input, format, parseJsonLinesLog(input));
  }
  if (format === 'text') {
    return createParsingResult(input, format, parsePlainTextLog(input));
  }

  const error: ParseError = {
    index: 0,
    code: 'UNSUPPORTED_FORMAT',
    message: `Unsupported log source format: ${format}`,
    raw: input.slice(0, 200),
  };
  return { sourceFormat: format, parse: { entries: [], errors: [error] }, summary: {
    totalRecords: 1,
    parsedCount: 0,
    failedCount: 1,
    skippedEmptyCount: 0,
    errorsByCode: { UNSUPPORTED_FORMAT: 1 },
  } };
}
