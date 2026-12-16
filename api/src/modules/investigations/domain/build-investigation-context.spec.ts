import type { PersistedIncident } from '../../incidents/infrastructure/persistence/analysis-persistence.service.js';
import { buildInvestigationContext } from './build-investigation-context.js';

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
      metadata: { requestId: '123' },
      raw: 'ERROR db timeout request 123',
    },
  ],
};

describe('buildInvestigationContext', () => {
  it('maps incident data and evidence to a serializable context', () => {
    const context = buildInvestigationContext(incident);

    expect(context.incident.id).toBe('incident-1');
    expect(context.incident.firstSeen).toBe('2026-01-01T00:00:00.000Z');
    expect(context.evidence).toHaveLength(1);
    expect(context.evidence[0]).toMatchObject({
      entryIndex: 0,
      level: 'ERROR',
      message: 'db timeout request 123',
      raw: 'ERROR db timeout request 123',
    });
  });
});
