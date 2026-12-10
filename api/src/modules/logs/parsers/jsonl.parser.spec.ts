import { parseJsonLinesLog } from './jsonl.parser';

describe('parseJsonLinesLog', () => {
  it('returns EMPTY_INPUT for blank input', () => {
    const result = parseJsonLinesLog('\n\n');
    expect(result.errors[0].code).toBe('EMPTY_INPUT');
  });

  it('parses valid JSONL lines and skips empty lines', () => {
    const input = [
      '{"level":"INFO","message":"a"}',
      '',
      '{"level":"ERR","message":"b","service":"s1"}',
    ].join('\n');
    const result = parseJsonLinesLog(input);
    expect(result.errors).toHaveLength(0);
    expect(result.entries).toHaveLength(2);
    expect(result.entries[0].level).toBe('INFO');
    expect(result.entries[1].level).toBe('ERROR');
    expect(result.entries[1].sourceLevel).toBe('ERR');
    expect(result.entries[1].service).toBe('s1');
  });

  it('collects INVALID_JSON per line', () => {
    const input = '{"level":"INFO","message":"ok"}\n{bad json\n';
    const result = parseJsonLinesLog(input);
    expect(result.entries).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].code).toBe('INVALID_JSON');
    expect(result.errors[0].index).toBe(1);
  });
});
