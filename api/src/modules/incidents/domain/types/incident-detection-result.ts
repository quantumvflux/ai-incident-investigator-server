import type { Incident, UngroupedEntry } from './incident';

export interface IncidentDetectionResult {
  incidents: Incident[];
  /** Entries not considered incidents (non ERROR/FATAL, or outside grouping rules). */
  ungroupedEntries: UngroupedEntry[];
}
