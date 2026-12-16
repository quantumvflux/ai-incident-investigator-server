import type { LogLevel } from '../enums/log-level.js';

export interface NormalizedLogEntry {
  /** Timestamp parsed if present; null when missing or unparseable (do not invent). */
  timestamp: Date | null;

  /** Canonical normalized level. */
  level: LogLevel;

  /**
   * Original level string as received from the source (before canonical mapping).
   * Preserved verbatim when present; null when no level was detected.
   */
  sourceLevel: string | null;

  /** Service/host/app name if detected by the parser; null otherwise. */
  service: string | null;

  /** Main log message/body. */
  message: string;

  /** Extra fields not mapped into the canonical shape. Never silently discarded. */
  metadata: Record<string, unknown>;

  /** Original raw line/record preserved for traceability. */
  raw: string;
}
