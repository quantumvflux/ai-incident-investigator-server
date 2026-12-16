import { jest } from '@jest/globals';
import { BadGatewayException, NotFoundException } from '@nestjs/common';
import type { PersistedIncident } from '../../../incidents/infrastructure/persistence/analysis-persistence.service.js';
import type { AnalysisPersistenceService } from '../../../incidents/infrastructure/persistence/analysis-persistence.service.js';
import type { InvestigationGenerator } from '../../domain/investigate-incident.js';
import type { InvestigationRepository } from '../persistence/investigation-repository.js';
import { InvestigationsController } from './investigations.controller.js';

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

const record = {
  id: 'investigation-1',
  incidentId: 'incident-1',
  ...report,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('InvestigationsController', () => {
  const getIncident = jest.fn(async (id: string) => (id === 'incident-1' ? incident : null));
  const generate = jest.fn(async () => report);
  const save = jest.fn(async () => record);
  const findByIncident = jest.fn(async (id: string) => (id === 'incident-1' ? record : null));
  const controller = new InvestigationsController(
    { getIncident } as unknown as AnalysisPersistenceService,
    { save, findByIncident } as unknown as InvestigationRepository,
    { generate } as unknown as InvestigationGenerator,
  );

  beforeEach(() => {
    getIncident.mockClear();
    generate.mockClear();
    save.mockClear();
  });

  it('generates and persists an investigation', async () => {
    await expect(controller.investigate('incident-1')).resolves.toEqual(record);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith('incident-1', report);
  });

  it('returns 404 when the incident does not exist', async () => {
    await expect(controller.investigate('missing')).rejects.toThrow(NotFoundException);
  });

  it('returns 502 when the generated report is invalid', async () => {
    generate.mockResolvedValueOnce({ ...report, summary: '' });

    await expect(controller.investigate('incident-1')).rejects.toThrow(BadGatewayException);
  });

  it('returns the persisted investigation and 404 when absent', async () => {
    await expect(controller.investigation('incident-1')).resolves.toEqual(record);
    await expect(controller.investigation('missing')).rejects.toThrow(NotFoundException);
  });
});
