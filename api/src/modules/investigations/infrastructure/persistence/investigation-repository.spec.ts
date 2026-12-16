import { jest } from '@jest/globals';
import type { PrismaService } from '../../../database/prisma.service.js';
import { InvestigationRepository } from './investigation-repository.js';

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

const row = {
  id: 'investigation-1',
  incidentId: 'incident-1',
  summary: report.summary,
  hypotheses: report.hypotheses,
  possibleRootCauses: report.possibleRootCauses,
  suggestedActions: report.suggestedActions,
  uncertaintyNotes: report.uncertaintyNotes,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('InvestigationRepository', () => {
  const upsert = jest.fn(async () => row);
  const findUnique = jest.fn(async () => row);
  const repository = new InvestigationRepository({
    client: { investigation: { upsert, findUnique } },
  } as unknown as PrismaService);

  it('upserts the report for an incident', async () => {
    const saved = await repository.save('incident-1', report);

    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { incidentId: 'incident-1' },
        create: expect.objectContaining({ incidentId: 'incident-1', summary: report.summary }),
      }),
    );
    expect(saved).toMatchObject({ id: 'investigation-1', incidentId: 'incident-1' });
    expect(saved.hypotheses).toEqual(report.hypotheses);
  });

  it('finds a report by incident id', async () => {
    await expect(repository.findByIncident('incident-1')).resolves.toMatchObject({
      id: 'investigation-1',
    });
    expect(findUnique).toHaveBeenCalledWith({ where: { incidentId: 'incident-1' } });
  });
});
