import type { LogSourceFormat } from './enums/log-source-format.js';
import type { ParseResult } from './types/parse-result.js';
import type { ParsingResult } from './types/parsing-result.js';

function countSkippedEmpty(input: string, format: LogSourceFormat): number {
  if (input.trim().length === 0) return 0;
  if (format === 'json') return 0;
  return input.split(/\r?\n/).filter((line) => line.trim().length === 0).length;
}

export function createParsingResult(
  input: string,
  format: LogSourceFormat,
  parse: ParseResult,
): ParsingResult {
  const errorsByCode: Record<string, number> = {};
  for (const err of parse.errors) {
    errorsByCode[err.code] = (errorsByCode[err.code] ?? 0) + 1;
  }

  const skippedEmptyCount = countSkippedEmpty(input, format);

  return {
    sourceFormat: format,
    parse,
    summary: {
      totalRecords: parse.entries.length + parse.errors.length + skippedEmptyCount,
      parsedCount: parse.entries.length,
      failedCount: parse.errors.length,
      skippedEmptyCount,
      errorsByCode,
    },
  };
}
