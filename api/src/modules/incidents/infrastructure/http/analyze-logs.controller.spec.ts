import { BadRequestException } from '@nestjs/common';
import { AnalyzeLogsController } from './analyze-logs.controller.js';

describe('AnalyzeLogsController', () => {
  const controller = new AnalyzeLogsController();

  it('returns the combined analysis for a valid text request', () => {
    const result = controller.analyze({
      format: 'text',
      content: '2026-01-01T00:00:00Z ERROR db timeout request 123',
    });

    expect(result.sourceFormat).toBe('text');
    expect(result.summary.parsedCount).toBe(1);
    expect(result.parse.entries).toHaveLength(1);
    expect(result.detection.incidents).toHaveLength(1);
  });

  it('accepts empty content and lets the parser report EMPTY_INPUT', () => {
    const result = controller.analyze({ format: 'jsonl', content: '' });

    expect(result.parse.errors[0].code).toBe('EMPTY_INPUT');
    expect(result.detection.incidents).toHaveLength(0);
  });

  it('rejects an unsupported format with BadRequestException', () => {
    expect(() => controller.analyze({ format: 'xml', content: '<xml/>' })).toThrow(
      BadRequestException,
    );
  });

  it('rejects a missing content field', () => {
    expect(() => controller.analyze({ format: 'text' })).toThrow(BadRequestException);
  });
});
