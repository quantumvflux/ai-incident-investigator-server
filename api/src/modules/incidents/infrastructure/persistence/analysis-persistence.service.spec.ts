import { jest } from '@jest/globals';
import { analyzeLogs } from '../../application/analyze-logs.js';
import { AnalysisPersistenceService } from './analysis-persistence.service.js';
import type { PrismaService } from '../../../database/prisma.service.js';

describe('AnalysisPersistenceService', () => {
  it('saves the batch, entries, incidents and timeline links in one transaction', async () => {
    const result = analyzeLogs(
      [
        '2026-01-01T00:00:00Z ERROR db timeout request 123',
        '2026-01-01T00:01:00Z ERROR db timeout request 456',
      ].join('\n'),
      'text',
    );

    const logBatchCreate = jest.fn(async () => ({ id: 'batch-1' }));
    const logEntryCreate = jest
      .fn()
      .mockResolvedValueOnce({ id: 'entry-0' })
      .mockResolvedValueOnce({ id: 'entry-1' });
    const incidentCreate = jest.fn(async () => ({ id: 'incident-1' }));
    const transaction = jest.fn(async (callback: (tx: unknown) => Promise<unknown>) =>
      callback({
        logBatch: { create: logBatchCreate },
        logEntry: { create: logEntryCreate },
        incident: { create: incidentCreate },
      }),
    );

    const prisma = { client: { $transaction: transaction } } as unknown as PrismaService;
    const service = new AnalysisPersistenceService(prisma);

    const persisted = await service.saveAnalysis(result);

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(persisted).toEqual({ batchId: 'batch-1', incidentIds: ['incident-1'] });
    expect(logBatchCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceFormat: 'text',
          parsedCount: 2,
          failedCount: 0,
        }),
      }),
    );
    expect(logEntryCreate).toHaveBeenCalledTimes(2);
    expect(logEntryCreate).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        data: expect.objectContaining({
          batchId: 'batch-1',
          entryIndex: 0,
          message: 'db timeout request 123',
        }),
      }),
    );
    expect(incidentCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          batchId: 'batch-1',
          occurrences: 2,
          entries: {
            create: [{ entryId: 'entry-0' }, { entryId: 'entry-1' }],
          },
        }),
      }),
    );
  });
});
