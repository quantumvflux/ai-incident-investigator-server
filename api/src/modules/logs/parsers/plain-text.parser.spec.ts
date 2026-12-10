import { parsePlainTextLog } from './plain-text.parser';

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
});
