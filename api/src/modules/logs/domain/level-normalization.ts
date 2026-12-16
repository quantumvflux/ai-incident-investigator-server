import { LOG_LEVELS, type LogLevel } from './enums/log-level.js';

export interface NormalizeLogLevelResult {
  /** Canonical level. */
  level: LogLevel;
  /**
   * Original level as received (verbatim). Null when no level was provided
   * (null/undefined/empty/whitespace-only). Matching is done on trimmed, lowercased input.
   */
  sourceLevel: string | null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string';
}

/**
 * Normalizes a raw log level string to a canonical level.
 * - Deterministic and centralized (do not duplicate mapping in parsers).
 * - Matching is case-insensitive and ignores surrounding whitespace.
 * - Always preserves the original `sourceLevel` verbatim when a value was present;
 *   if missing/blank, `sourceLevel` is null and level is UNKNOWN.
 * - Unknown non-empty values map to UNKNOWN (documented behavior).
 */
export function normalizeLogLevel(rawLevel: unknown): NormalizeLogLevelResult {
  if (rawLevel === null || rawLevel === undefined) {
    return { level: 'UNKNOWN', sourceLevel: null };
  }

  if (!isNonEmptyString(rawLevel)) {
    // Non-string values (number, object, etc.) are treated as unknown; preserve best-effort string form.
    const asString = String(rawLevel);
    return { level: 'UNKNOWN', sourceLevel: asString };
  }

  const sourceLevel = rawLevel;
  const trimmed = rawLevel.trim();

  if (trimmed.length === 0) {
    return { level: 'UNKNOWN', sourceLevel: null };
  }

  const key = trimmed.toLowerCase();

  // Canonical names passthrough (already canonical in common forms).
  if (key === 'debug') return { level: 'DEBUG', sourceLevel };
  if (key === 'info') return { level: 'INFO', sourceLevel };
  if (key === 'warn') return { level: 'WARN', sourceLevel };
  if (key === 'error') return { level: 'ERROR', sourceLevel };
  if (key === 'fatal') return { level: 'FATAL', sourceLevel };

  // Extended / alias mapping (documented decisions).
  // DEBUG family
  if (key === 'dbg' || key === 'trace') return { level: 'DEBUG', sourceLevel };

  // INFO family
  if (key === 'information' || key === 'log') return { level: 'INFO', sourceLevel };

  // WARN family
  if (key === 'warning' || key === 'wrn') return { level: 'WARN', sourceLevel };

  // ERROR family
  // Note: "erro" is a common Spanish typo; included for robustness.
  // "severe" (e.g. Java util logging) is treated as ERROR (pragmatic choice).
  if (key === 'err' || key === 'erro' || key === 'severe') return { level: 'ERROR', sourceLevel };

  // FATAL family
  // CRITICAL/crit mapped to FATAL (explicit requirement).
  // emerg/emergency/alert/panic are high severity; mapped conservatively to FATAL (documented).
  if (
    key === 'critical' ||
    key === 'crit' ||
    key === 'emerg' ||
    key === 'emergency' ||
    key === 'alert' ||
    key === 'panic'
  ) {
    return { level: 'FATAL', sourceLevel };
  }

  return { level: 'UNKNOWN', sourceLevel };
}

export { LOG_LEVELS };
export type { LogLevel };
