import { z } from 'zod';
import { LOG_LEVELS } from '../enums/log-level.js';
import type { NormalizedLogEntry } from '../types/normalized-log-entry.js';

export const normalizedLogEntrySchema = z.object({
  timestamp: z.date().nullable(),
  level: z.enum(LOG_LEVELS),
  sourceLevel: z.string().nullable(),
  service: z.string().nullable(),
  message: z.string().min(1),
  metadata: z.record(z.string(), z.unknown()),
  raw: z.string().min(1),
});

export type NormalizedLogEntryInput = z.infer<typeof normalizedLogEntrySchema>;

export function validateNormalizedLogEntry(candidate: unknown): candidate is NormalizedLogEntry {
  return normalizedLogEntrySchema.safeParse(candidate).success;
}
