import type { NormalizedLogEntry } from './normalized-log-entry.js';
import type { ParseError } from './parse-error.js';

export interface ParseResult {
  entries: NormalizedLogEntry[];
  errors: ParseError[];
}
