export type ParseErrorCode =
  | 'EMPTY_INPUT'
  | 'UNPARSEABLE_LINE'
  | 'INVALID_JSON'
  | 'UNSUPPORTED_FORMAT'
  | 'INVALID_ENTRY'
  | 'UNKNOWN';

export interface ParseError {
  /** Line index (0-based) or record index when applicable. */
  index: number;
  /** Stable code for tests/UI. */
  code: ParseErrorCode;
  /** Human-readable message. */
  message: string;
  /** Raw text/object involved when useful for debugging. */
  raw?: string;
}
