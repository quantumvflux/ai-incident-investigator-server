import { computeFingerprint, normalizeMessageForFingerprint } from './fingerprint.js';

describe('normalizeMessageForFingerprint', () => {
  it('lowercases, trims and collapses whitespace', () => {
    expect(normalizeMessageForFingerprint('  Database   CONNECTION Timeout  ')).toBe('database connection timeout');
  });

  it('replaces volatile values with placeholders', () => {
    const msg =
      'User 123 failed from 10.0.0.5 at 2026-01-02T03:04:05Z with id 550e8400-e29b-41d4-a716-446655440000';
    const normalized = normalizeMessageForFingerprint(msg);
    expect(normalized).toContain('<num>');
    expect(normalized).toContain('<ip>');
    expect(normalized).toContain('<timestamp>');
    expect(normalized).toContain('<uuid>');
  });
});

describe('computeFingerprint', () => {
  it('is deterministic and stable across volatile values', () => {
    const a = computeFingerprint({ service: 'api', level: 'ERROR', message: 'timeout for request 123' });
    const b = computeFingerprint({ service: 'API', level: 'ERROR', message: 'timeout for request 456' });
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });

  it('changes when level or service changes', () => {
    const base = computeFingerprint({ service: 'api', level: 'ERROR', message: 'boom' });
    expect(computeFingerprint({ service: 'api', level: 'FATAL', message: 'boom' })).not.toBe(base);
    expect(computeFingerprint({ service: 'web', level: 'ERROR', message: 'boom' })).not.toBe(base);
  });
});
