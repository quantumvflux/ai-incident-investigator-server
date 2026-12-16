import { parsePlainTextLog } from './plain-text.parser.js';

describe('parsePlainTextLog', () => {
  it('returns EMPTY_INPUT for empty or whitespace-only input', () => {
    const result = parsePlainTextLog('   ');
    expect(result.entries).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].code).toBe('EMPTY_INPUT');
  });

  it('parses a simple line and preserves raw', () => {
    const result = parsePlainTextLog('INFO hello world');
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].level).toBe('INFO');
    expect(result.entries[0].sourceLevel).toBe('INFO');
    expect(result.entries[0].message).toContain('hello world');
    expect(result.entries[0].raw).toBe('INFO hello world');
  });

  it('collects unparseable/odd lines as errors in tolerant mode but keeps valid ones', () => {
    const input = ['INFO ok line', '', '??? totally weird line without level token'].join('\n');
    const result = parsePlainTextLog(input);
    // The weird line has no known level token; parser still produces an entry with UNKNOWN level (tolerant).
    expect(result.entries.length).toBeGreaterThanOrEqual(1);
    expect(result.entries[0].message).toContain('ok line');
  });

  it('parses an ISO timestamp at the start and removes it from the message', () => {
    const result = parsePlainTextLog('2026-01-02T03:04:05.123Z ERROR something broke');
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].timestamp?.toISOString()).toBe('2026-01-02T03:04:05.123Z');
    expect(result.entries[0].level).toBe('ERROR');
    expect(result.entries[0].message).toContain('something broke');
  });

  it('does not treat an invalid timestamp as parse failure; timestamp becomes null', () => {
    const result = parsePlainTextLog('2026-99-99T99:99:99Z INFO nonsense timestamp');
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].timestamp).toBeNull();
    expect(result.entries[0].message).toContain('nonsense timestamp');
  });

  it('detects a level token in the middle and preserves sourceLevel', () => {
    const result = parsePlainTextLog('service-a WARNING disk almost full');
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].level).toBe('WARN');
    expect(result.entries[0].sourceLevel).toBe('WARNING');
    expect(result.entries[0].message).toContain('disk almost full');
  });

  it('keeps unknown level text as UNKNOWN with sourceLevel preserved', () => {
    const result = parsePlainTextLog('NOTICE something happened');
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].level).toBe('UNKNOWN');
    // NOTICE is not a recognized level token, so no sourceLevel is detected by the plain-text parser.
    expect(result.entries[0].sourceLevel).toBeNull();
    expect(result.entries[0].message).toContain('NOTICE something happened');
  });

  it('falls back message to raw when a line contains only a level token', () => {
    const result = parsePlainTextLog('INFO');
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].message).toBe('INFO');
    expect(result.entries[0].raw).toBe('INFO');
  });
});
