import { jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';
import { AnalyzeLogsController } from './analyze-logs.controller.js';
import type { AnalysisPersistenceService } from '../persistence/analysis-persistence.service.js';

describe('AnalyzeLogsController', () => {
  const saveAnalysis = jest.fn(async () => ({ batchId: 'batch-1', incidentIds: ['incident-1'] }));
  const persistence = { saveAnalysis } as unknown as AnalysisPersistenceService;
  const controller = new AnalyzeLogsController(persistence);

  beforeEach(() => {
    saveAnalysis.mockClear();
  });

  it('returns the combined analysis for a valid text request', async () => {
    const result = await controller.analyze({
      format: 'text',
      content: '2026-01-01T00:00:00Z ERROR db timeout request 123',
    });

    expect(result.sourceFormat).toBe('text');
    expect(result.summary.parsedCount).toBe(1);
    expect(result.parse.entries).toHaveLength(1);
    expect(result.detection.incidents).toHaveLength(1);
    expect(saveAnalysis).not.toHaveBeenCalled();
  });

  it('accepts empty content and lets the parser report EMPTY_INPUT', async () => {
    const result = await controller.analyze({ format: 'jsonl', content: '' });

    expect(result.parse.errors[0].code).toBe('EMPTY_INPUT');
    expect(result.detection.incidents).toHaveLength(0);
  });

  it('persists the analysis when persist is true', async () => {
    const result = await controller.analyze({
      format: 'text',
      content: 'ERROR db timeout request 123',
      persist: true,
    });

    expect(saveAnalysis).toHaveBeenCalledTimes(1);
    expect(result.persistence).toEqual({ batchId: 'batch-1', incidentIds: ['incident-1'] });
  });

  it('rejects an unsupported format with BadRequestException', async () => {
    await expect(controller.analyze({ format: 'xml', content: '<xml/>' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects a missing content field', async () => {
    await expect(controller.analyze({ format: 'text' })).rejects.toThrow(BadRequestException);
  });
});
