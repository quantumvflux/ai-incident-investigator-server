import { jest } from '@jest/globals';
import type { PersistedIncident } from '../../incidents/infrastructure/persistence/analysis-persistence.service.js';
import {
  InvalidInvestigationReportError,
  investigateIncident,
} from './investigate-incident.js';
import type { InvestigationGenerator } from './investigate-incident.js';

const incident: PersistedIncident = {
  id: 'incident-1',
  fingerprint: 'fp',
  normalizedMessage: 'db timeout request <num>',
  service: 'api',
  level: 'ERROR',
  severity: 'MEDIUM',
  occurrences: 1,
  firstSeen: new Date('2026-01-01T00:00:00.000Z'),
  lastSeen: new Date('2026-01-01T00:00:00.000Z'),
  entries: [
    {
      entryIndex: 0,
      timestamp: new Date('2026-01-01T00:00:00.000Z'),
      level: 'ERROR',
      service: 'api',
      message: 'db timeout request 123',
      metadata: {},
      raw: 'ERROR db timeout request 123',
    },
  ],
};

const report = {
  summary: 'Repeated database timeouts on api.',
  hypotheses: [
    {
      statement: 'Connection pool may be exhausted.',
      confidence: 'medium',
      supportingEvidence: [{ entryIndex: 0, quote: 'db timeout' }],
    },
  ],
  possibleRootCauses: ['Connection pool exhaustion'],
  suggestedActions: ['Inspect pool utilization'],
  uncertaintyNotes: 'No database metrics were provided.',
};

describe('investigateIncident', () => {
  it('returns a validated report from the generator', async () => {
    const generator: InvestigationGenerator = { generate: jest.fn(async () => report) };

    await expect(investigateIncident(incident, generator)).resolves.toEqual(report);
  });

  it('rejects reports that cite evidence outside the incident', async () => {
    const invalidReport = {
      ...report,
      hypotheses: [
        {
          ...report.hypotheses[0],
          supportingEvidence: [{ entryIndex: 9, quote: 'db timeout' }],
        },
      ],
    };
    const generator: InvestigationGenerator = { generate: jest.fn(async () => invalidReport) };

    await expect(investigateIncident(incident, generator)).rejects.toThrow(
      InvalidInvestigationReportError,
    );
  });

  it('rejects reports that do not match the schema', async () => {
    const generator: InvestigationGenerator = {
      generate: jest.fn(async () => ({ ...report, summary: '' })),
    };

    await expect(investigateIncident(incident, generator)).rejects.toThrow(
      InvalidInvestigationReportError,
    );
  });
});
