import { normalizeLogLevel } from './level-normalization.js';

describe('normalizeLogLevel', () => {
  it('preserves original sourceLevel (Option A, verbatim) and maps canonical levels', () => {
    expect(normalizeLogLevel('WARNING')).toEqual({ level: 'WARN', sourceLevel: 'WARNING' });
    expect(normalizeLogLevel('warning')).toEqual({ level: 'WARN', sourceLevel: 'warning' });
    expect(normalizeLogLevel('  Warn  ')).toEqual({ level: 'WARN', sourceLevel: '  Warn  ' });
  });

  it('maps common aliases: ERR/ERRO and CRITICAL/crit/panic family', () => {
    expect(normalizeLogLevel('ERR')).toEqual({ level: 'ERROR', sourceLevel: 'ERR' });
    expect(normalizeLogLevel('err')).toEqual({ level: 'ERROR', sourceLevel: 'err' });
    expect(normalizeLogLevel('Error')).toEqual({ level: 'ERROR', sourceLevel: 'Error' });
    expect(normalizeLogLevel('erro')).toEqual({ level: 'ERROR', sourceLevel: 'erro' });

    expect(normalizeLogLevel('CRITICAL')).toEqual({ level: 'FATAL', sourceLevel: 'CRITICAL' });
    expect(normalizeLogLevel('critical')).toEqual({ level: 'FATAL', sourceLevel: 'critical' });
    expect(normalizeLogLevel('crit')).toEqual({ level: 'FATAL', sourceLevel: 'crit' });
    expect(normalizeLogLevel('panic')).toEqual({ level: 'FATAL', sourceLevel: 'panic' });
  });

  it('handles extended aliases (trace, log, severe, emerg, alert)', () => {
    expect(normalizeLogLevel('trace')).toEqual({ level: 'DEBUG', sourceLevel: 'trace' });
    expect(normalizeLogLevel('LOG')).toEqual({ level: 'INFO', sourceLevel: 'LOG' });
    expect(normalizeLogLevel('severe')).toEqual({ level: 'ERROR', sourceLevel: 'severe' });
    expect(normalizeLogLevel('emerg')).toEqual({ level: 'FATAL', sourceLevel: 'emerg' });
    expect(normalizeLogLevel('alert')).toEqual({ level: 'FATAL', sourceLevel: 'alert' });
  });

  it('returns UNKNOWN and preserves sourceLevel for unknown non-empty values', () => {
    expect(normalizeLogLevel('weird_level')).toEqual({ level: 'UNKNOWN', sourceLevel: 'weird_level' });
    expect(normalizeLogLevel('notice')).toEqual({ level: 'UNKNOWN', sourceLevel: 'notice' });
  });

  it('returns UNKNOWN with sourceLevel null for null/undefined/empty/whitespace-only', () => {
    expect(normalizeLogLevel(null)).toEqual({ level: 'UNKNOWN', sourceLevel: null });
    expect(normalizeLogLevel(undefined)).toEqual({ level: 'UNKNOWN', sourceLevel: null });
    expect(normalizeLogLevel('')).toEqual({ level: 'UNKNOWN', sourceLevel: null });
    expect(normalizeLogLevel('   ')).toEqual({ level: 'UNKNOWN', sourceLevel: null });
  });
});
