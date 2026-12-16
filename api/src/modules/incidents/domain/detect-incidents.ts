import type { NormalizedLogEntry } from '../../logs/domain/types/normalized-log-entry.js';
import type { Incident, IncidentTimelinePoint } from './types/incident.js';
import type { IncidentDetectionResult } from './types/incident-detection-result.js';
import type { IncidentSeverity } from './enums/incident-severity.js';
import { computeFingerprint, normalizeMessageForFingerprint } from './fingerprint.js';

export interface DetectIncidentsOptions {
  /** Max time gap between consecutive grouped entries. Default: 10 minutes. */
  timeWindowMs?: number;
  /** Minimum occurrences to form an incident. Default: 1. */
  minOccurrences?: number;
}

interface GroupState {
  fingerprint: string;
  normalizedMessage: string;
  services: Set<string>;
  level: 'ERROR' | 'FATAL';
  entries: Array<{ index: number; entry: NormalizedLogEntry }>;
}

const DEFAULT_TIME_WINDOW_MS = 10 * 60 * 1000;
const DEFAULT_MIN_OCCURRENCES = 1;

function effectiveTime(ts: Date | null): number {
  return ts === null ? 0 : ts.getTime();
}

function deriveSeverity(level: 'ERROR' | 'FATAL', occurrences: number): IncidentSeverity {
  if (level === 'FATAL') return 'CRITICAL';
  if (occurrences >= 5) return 'HIGH';
  return 'MEDIUM';
}

function isIncidentLevel(level: NormalizedLogEntry['level']): level is 'ERROR' | 'FATAL' {
  return level === 'ERROR' || level === 'FATAL';
}

function isWithinWindow(a: NormalizedLogEntry, b: NormalizedLogEntry, windowMs: number): boolean {
  const at = effectiveTime(a.timestamp);
  const bt = effectiveTime(b.timestamp);
  return Math.abs(at - bt) <= windowMs;
}

function buildTimeline(group: GroupState): IncidentTimelinePoint[] {
  return group.entries
    .map(({ index, entry }) => ({
      entryIndex: index,
      timestamp: entry.timestamp,
      level: entry.level,
      raw: entry.raw,
    }))
    .sort((a, b) => {
      const at = a.timestamp === null ? Number.POSITIVE_INFINITY : a.timestamp.getTime();
      const bt = b.timestamp === null ? Number.POSITIVE_INFINITY : b.timestamp.getTime();
      return at - bt || a.entryIndex - b.entryIndex;
    });
}

export function detectIncidents(
  entries: NormalizedLogEntry[],
  options: DetectIncidentsOptions = {},
): IncidentDetectionResult {
  const timeWindowMs = options.timeWindowMs ?? DEFAULT_TIME_WINDOW_MS;
  const minOccurrences = options.minOccurrences ?? DEFAULT_MIN_OCCURRENCES;

  const groupsByFingerprint = new Map<string, GroupState[]>();
  const ungrouped: IncidentDetectionResult['ungroupedEntries'] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!isIncidentLevel(entry.level)) {
      ungrouped.push({ entryIndex: i, entry });
      continue;
    }

    const fingerprint = computeFingerprint({
      service: entry.service,
      level: entry.level,
      message: entry.message,
    });
    const normalizedMessage = normalizeMessageForFingerprint(entry.message);
    const serviceKey = (entry.service ?? '').trim().toLowerCase() || '<unknown>';

    const candidates = groupsByFingerprint.get(fingerprint) ?? [];
    const matching = candidates.find((group) => {
      const lastEntry = group.entries[group.entries.length - 1].entry;
      return isWithinWindow(lastEntry, entry, timeWindowMs);
    });

    if (matching) {
      matching.services.add(serviceKey);
      if (entry.level === 'FATAL') matching.level = 'FATAL';
      matching.entries.push({ index: i, entry });
      continue;
    }

    const group: GroupState = {
      fingerprint,
      normalizedMessage,
      services: new Set([serviceKey]),
      level: entry.level,
      entries: [{ index: i, entry }],
    };
    candidates.push(group);
    groupsByFingerprint.set(fingerprint, candidates);
  }

  const incidents: Incident[] = [];
  for (const groups of groupsByFingerprint.values()) {
    for (const group of groups) {
      if (group.entries.length < minOccurrences) {
        for (const item of group.entries) {
          ungrouped.push({ entryIndex: item.index, entry: item.entry });
        }
        continue;
      }

      const timeline = buildTimeline(group);
      const timestamps = group.entries
        .map(({ entry }) => entry.timestamp)
        .filter((ts): ts is Date => ts !== null)
        .sort((a, b) => a.getTime() - b.getTime());

      const onlyService = group.services.size === 1 ? [...group.services][0] : null;
      const service = onlyService === '<unknown>' ? null : onlyService;

      incidents.push({
        fingerprint: group.fingerprint,
        normalizedMessage: group.normalizedMessage,
        service,
        level: group.level,
        severity: deriveSeverity(group.level, group.entries.length),
        occurrences: group.entries.length,
        firstSeen: timestamps[0] ?? null,
        lastSeen: timestamps[timestamps.length - 1] ?? null,
        timeline,
      });
    }
  }

  return { incidents, ungroupedEntries: ungrouped };
}
