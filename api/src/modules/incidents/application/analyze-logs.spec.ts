import { analyzeLogs } from './analyze-logs.js';

describe('analyzeLogs', () => {
  it('parses text and detects repeated ERROR incidents', () => {
    const input = [
      '2026-01-01T00:00:00Z ERROR db connection timeout for request 123',
      '2026-01-01T00:01:00Z ERROR db connection timeout for request 456',
      '2026-01-01T00:02:00Z INFO health ok',
    ].join('\n');

    const result = analyzeLogs(input, 'text');

    expect(result.sourceFormat).toBe('text');
    expect(result.summary.parsedCount).toBe(3);
    expect(result.parse.entries).toHaveLength(3);
    expect(result.detection.incidents).toHaveLength(1);
    expect(result.detection.incidents[0].occurrences).toBe(2);
    expect(result.detection.ungroupedEntries).toHaveLength(1);
  });

  it('works with jsonl input and keeps parsing errors in the result', () => {
    const input = [
      '{"level":"FATAL","message":"process crashed","service":"api","timestamp":"2026-01-01T00:00:00Z"}',
      '{bad json',
    ].join('\n');

    const result = analyzeLogs(input, 'jsonl');

    expect(result.sourceFormat).toBe('jsonl');
    expect(result.summary.failedCount).toBe(1);
    expect(result.detection.incidents).toHaveLength(1);
    expect(result.detection.incidents[0].severity).toBe('CRITICAL');
  });
});
