import { parseLogsByFormat } from './parse-logs-by-format.js';

describe('parseLogsByFormat', () => {
  it('dispatches text input to the plain-text parser and returns a summary', () => {
    const result = parseLogsByFormat('INFO hello\n', 'text');
    expect(result.sourceFormat).toBe('text');
    expect(result.parse.errors).toHaveLength(0);
    expect(result.parse.entries[0].level).toBe('INFO');
    expect(result.summary).toMatchObject({ parsedCount: 1, failedCount: 0, skippedEmptyCount: 1 });
  });

  it('dispatches json input to the JSON parser', () => {
    const result = parseLogsByFormat('{"level":"ERR","message":"boom"}', 'json');
    expect(result.parse.errors).toHaveLength(0);
    expect(result.parse.entries[0].level).toBe('ERROR');
    expect(result.summary.parsedCount).toBe(1);
  });

  it('dispatches jsonl input to the JSONL parser', () => {
    const result = parseLogsByFormat('{"level":"WARN","message":"a"}\n{"level":"FATAL","message":"b"}', 'jsonl');
    expect(result.parse.errors).toHaveLength(0);
    expect(result.parse.entries).toHaveLength(2);
    expect(result.summary.parsedCount).toBe(2);
  });

  it('returns UNSUPPORTED_FORMAT for unknown format without throwing', () => {
    const result = parseLogsByFormat('whatever', 'unknown');
    expect(result.parse.entries).toHaveLength(0);
    expect(result.parse.errors[0].code).toBe('UNSUPPORTED_FORMAT');
    expect(result.summary.failedCount).toBe(1);
    expect(result.summary.errorsByCode.UNSUPPORTED_FORMAT).toBe(1);
  });
});
