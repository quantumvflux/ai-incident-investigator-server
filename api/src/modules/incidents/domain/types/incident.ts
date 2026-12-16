import type { NormalizedLogEntry } from '../../../logs/domain/types/normalized-log-entry.js';
import type { IncidentSeverity } from '../enums/incident-severity.js';

export interface IncidentTimelinePoint {
  /** Index of the source entry in the input array. */
  entryIndex: number;
  /** Timestamp of the entry when available. */
  timestamp: Date | null;
  /** Canonical level of the entry. */
  level: NormalizedLogEntry['level'];
  /** Original raw log line/record. */
  raw: string;
}

export interface Incident {
  /** SHA-256 fingerprint (hex). */
  fingerprint: string;
  /** Stable, human-readable normalized message used for grouping. */
  normalizedMessage: string;
  /** Service name when all grouped entries share it; null when mixed/unknown. */
  service: string | null;
  /** Highest canonical level observed in this incident. */
  level: 'ERROR' | 'FATAL';
  /** Deterministic severity derived from level and occurrence count. */
  severity: IncidentSeverity;
  /** Number of grouped entries. */
  occurrences: number;
  /** First/last timestamps when available. */
  firstSeen: Date | null;
  lastSeen: Date | null;
  /** Timeline ordered by timestamp (null timestamps last). */
  timeline: IncidentTimelinePoint[];
}

export interface UngroupedEntry {
  entryIndex: number;
  entry: NormalizedLogEntry;
}
