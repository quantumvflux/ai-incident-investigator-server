import type { NormalizedLogEntry } from './types/normalized-log-entry.js';
import { normalizedLogEntrySchema } from './schemas/normalized-log-entry.schema.js';

export interface FinalizeNormalizedEntryResult {
  ok: true;
  entry: NormalizedLogEntry;
}

export interface FinalizeNormalizedEntryError {
  ok: false;
  message: string;
}

function toPlainObject(value: unknown): Record<string, unknown> {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return { ...(value as Record<string, unknown>) };
  }
  return {};
}

/**
 * Final normalization/validation step shared by parsers (Option B).
 * - Ensures service is trimmed or null.
 * - Ensures metadata is a plain object.
 * - Ensures message is non-empty (fallback to raw when needed).
 * - Validates the final shape with Zod.
 */
export function finalizeNormalizedEntry(
  candidate: Omit<NormalizedLogEntry, 'service' | 'message' | 'metadata'> & {
    service: string | null;
    message: string;
    metadata: unknown;
  },
): FinalizeNormalizedEntryResult | FinalizeNormalizedEntryError {
  const service =
    typeof candidate.service === 'string' && candidate.service.trim().length > 0
      ? candidate.service.trim()
      : candidate.service === null
        ? null
        : typeof candidate.service === 'string'
          ? null
          : null;

  const metadata = toPlainObject(candidate.metadata);

  let message = typeof candidate.message === 'string' ? candidate.message.trim() : '';
  if (message.length === 0) {
    const rawFallback = typeof candidate.raw === 'string' ? candidate.raw.trim() : '';
    message = rawFallback.length > 0 ? rawFallback : '';
  }

  const normalized: NormalizedLogEntry = {
    timestamp: candidate.timestamp instanceof Date && !Number.isNaN(candidate.timestamp.getTime()) ? candidate.timestamp : null,
    level: candidate.level,
    sourceLevel: candidate.sourceLevel,
    service,
    message,
    metadata,
    raw: candidate.raw,
  };

  const parsed = normalizedLogEntrySchema.safeParse(normalized);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      message: firstIssue ? `${firstIssue.path.join('.')}: ${firstIssue.message}` : 'Invalid normalized entry.',
    };
  }

  return { ok: true, entry: parsed.data };
}
