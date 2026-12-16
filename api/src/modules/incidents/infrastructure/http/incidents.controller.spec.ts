import { jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { IncidentsController } from './incidents.controller.js';
import type { AnalysisPersistenceService } from '../persistence/analysis-persistence.service.js';

describe('IncidentsController', () => {
  const listIncidents = jest.fn(async () => [{ id: 'incident-1', severity: 'MEDIUM' }]);
  const getIncident = jest.fn(async (id: string) =>
    id === 'incident-1' ? { id, entries: [] } : null,
  );
  const persistence = { listIncidents, getIncident } as unknown as AnalysisPersistenceService;
  const controller = new IncidentsController(persistence);

  it('lists persisted incidents', async () => {
    await expect(controller.list()).resolves.toEqual([{ id: 'incident-1', severity: 'MEDIUM' }]);
  });

  it('returns a persisted incident by id', async () => {
    await expect(controller.detail('incident-1')).resolves.toEqual({ id: 'incident-1', entries: [] });
  });

  it('throws NotFoundException for an unknown id', async () => {
    await expect(controller.detail('missing')).rejects.toThrow(NotFoundException);
  });
});
