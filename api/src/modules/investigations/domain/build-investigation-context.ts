import type { PersistedIncident } from '../../incidents/infrastructure/persistence/analysis-persistence.service.js';

export interface InvestigationContextEvidence {
  entryIndex: number;
  timestamp: string | null;
  level: string;
  service: string | null;
  message: string;
  raw: string;
}

export interface InvestigationContext {
  incident: {
    id: string;
    fingerprint: string;
    normalizedMessage: string;
    service: string | null;
    level: string;
    severity: string;
    occurrences: number;
    firstSeen: string | null;
    lastSeen: string | null;
  };
  evidence: InvestigationContextEvidence[];
}

export function buildInvestigationContext(incident: PersistedIncident): InvestigationContext {
  return {
    incident: {
      id: incident.id,
      fingerprint: incident.fingerprint,
      normalizedMessage: incident.normalizedMessage,
      service: incident.service,
      level: incident.level,
      severity: incident.severity,
      occurrences: incident.occurrences,
      firstSeen: incident.firstSeen?.toISOString() ?? null,
      lastSeen: incident.lastSeen?.toISOString() ?? null,
    },
    evidence: incident.entries.map((entry) => ({
      entryIndex: entry.entryIndex,
      timestamp: entry.timestamp?.toISOString() ?? null,
      level: entry.level,
      service: entry.service,
      message: entry.message,
      raw: entry.raw,
    })),
  };
}
