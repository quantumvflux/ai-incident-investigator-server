import type { NormalizedLogEntry } from './normalized-log-entry';
import type { ParseError } from './parse-error';

export interface ParseResult {
  entries: NormalizedLogEntry[];
  errors: ParseError[];
}
