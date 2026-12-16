import { parseJsonLog } from './json.parser.js';

describe('parseJsonLog', () => {
  it('returns EMPTY_INPUT for blank input', () => {
    const result = parseJsonLog('  ');
    expect(result.entries).toHaveLength(0);
    expect(result.errors[0].code).toBe('EMPTY_INPUT');
  });

  it('parses a single JSON object', () => {
    const input = JSON.stringify({
      level: 'warning',
      message: 'disk almost full',
      service: 'api',
      timestamp: '2026-01-01T00:00:00.000Z',
    });
    const result = parseJsonLog(input);
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].level).toBe('WARN');
    expect(result.entries[0].sourceLevel).toBe('warning');
    expect(result.entries[0].service).toBe('api');
    expect(result.entries[0].message).toBe('disk almost full');
    expect(result.entries[0].timestamp?.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(result.entries[0].metadata).toMatchObject({ message: 'disk almost full' });
  });

  it('parses an array of JSON objects and tolerates non-object items', () => {
    const input = JSON.stringify([
      { level: 'ERROR', message: 'boom' },
      'not-an-object',
    ]);
    const result = parseJsonLog(input);
    expect(result.entries).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].code).toBe('UNPARSEABLE_LINE');
  });

  it('returns INVALID_JSON for invalid input', () => {
    const result = parseJsonLog('{not json');
    expect(result.entries).toHaveLength(0);
    expect(result.errors[0].code).toBe('INVALID_JSON');
  });

  it('trims service and falls back message from raw when message is empty', () => {
    const input = JSON.stringify({ level: 'INFO', message: '   ', service: '  my-svc  ' });
    const result = parseJsonLog(input);
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].service).toBe('my-svc');
    expect(result.entries[0].message.length).toBeGreaterThan(0);
  });

  it('sets timestamp null when timestamp is invalid', () => {
    const input = JSON.stringify({ level: 'INFO', message: 'hi', timestamp: 'not-a-date' });
    const result = parseJsonLog(input);
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].timestamp).toBeNull();
  });
});
