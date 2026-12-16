import type { NormalizedLogEntry } from '../../logs/domain/types/normalized-log-entry.js';
import { detectIncidents } from './detect-incidents.js';

function entry(
  overrides: Partial<NormalizedLogEntry> & Pick<NormalizedLogEntry, 'message'>,
): NormalizedLogEntry {
  const { message, ...rest } = overrides;
  return {
    timestamp: null,
    level: 'ERROR',
    sourceLevel: 'ERROR',
    service: 'api',
    metadata: {},
    raw: message,
    message,
    ...rest,
  };
}

describe('detectIncidents', () => {
  it('groups repeated ERROR entries with the same normalized message', () => {
    const entries = [
      entry({ message: 'db timeout for request 123', timestamp: new Date('2026-01-01T00:00:00Z') }),
      entry({ message: 'db timeout for request 456', timestamp: new Date('2026-01-01T00:01:00Z') }),
    ];

    const result = detectIncidents(entries);
    expect(result.incidents).toHaveLength(1);
    expect(result.incidents[0].occurrences).toBe(2);
    expect(result.incidents[0].normalizedMessage).toBe('db timeout for request <num>');
    expect(result.incidents[0].timeline).toHaveLength(2);
    expect(result.ungroupedEntries).toHaveLength(0);
  });

  it('keeps ERROR and FATAL with different levels in separate incidents', () => {
    const entries = [entry({ message: 'boom', level: 'ERROR' }), entry({ message: 'boom', level: 'FATAL' })];
    const result = detectIncidents(entries);
    expect(result.incidents).toHaveLength(2);
  });

  it('leaves non-error entries ungrouped', () => {
    const entries = [
      entry({ message: 'all good', level: 'INFO' }),
      entry({ message: 'warn', level: 'WARN' }),
    ];
    const result = detectIncidents(entries);
    expect(result.incidents).toHaveLength(0);
    expect(result.ungroupedEntries).toHaveLength(2);
  });

  it('does not group entries outside the configured time window', () => {
    const entries = [
      entry({ message: 'boom 1', timestamp: new Date('2026-01-01T00:00:00Z') }),
      entry({ message: 'boom 2', timestamp: new Date('2026-01-01T01:00:00Z') }),
    ];
    const result = detectIncidents(entries, { timeWindowMs: 10 * 60 * 1000 });
    expect(result.incidents).toHaveLength(2);
  });

  it('uses CRITICAL severity for FATAL and MEDIUM/HIGH for ERROR by count', () => {
    const fatal = detectIncidents([entry({ message: 'fatal boom', level: 'FATAL' })]);
    expect(fatal.incidents[0].severity).toBe('CRITICAL');

    const few = detectIncidents([entry({ message: 'err boom' }), entry({ message: 'err boom' })]);
    expect(few.incidents[0].severity).toBe('MEDIUM');

    const many = detectIncidents(
      Array.from({ length: 5 }, () => entry({ message: 'err boom' })),
    );
    expect(many.incidents[0].severity).toBe('HIGH');
  });
});
