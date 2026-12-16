import type { LogSourceFormat } from '../enums/log-source-format.js';
import type { ParseResult } from './parse-result.js';

export interface ParsingResultSummary {
  /** Total number of considered lines/records (parsed + failed + skipped empty). */
  totalRecords: number;
  /** Number of normalized log entries produced. */
  parsedCount: number;
  /** Number of records that produced an error. */
  failedCount: number;
  /** Number of blank lines/records intentionally skipped. */
  skippedEmptyCount: number;
  /** Errors grouped by stable code. */
  errorsByCode: Record<string, number>;
}

export interface ParsingResult {
  /** Source format used for parsing. */
  sourceFormat: LogSourceFormat;
  /** Raw parse output (entries and detailed errors). */
  parse: ParseResult;
  /** Machine-readable summary useful for processing status/UI. */
  summary: ParsingResultSummary;
}
