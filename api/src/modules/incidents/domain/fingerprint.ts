import { createHash } from 'node:crypto';

/** Replaces volatile values with placeholders so repeated messages group together. */
export function normalizeMessageForFingerprint(rawMessage: string): string {
  let s = rawMessage.trim().toLowerCase();

  // UUIDs.
  s = s.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/g, '<uuid>');
  // ISO/date-time-ish values.
  s = s.replace(/\b\d{4}-\d{2}-\d{2}(?:[t ]\d{2}:\d{2}:\d{2}(?:\.\d+)?)?z?\b/g, '<timestamp>');
  // IPv4 addresses.
  s = s.replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '<ip>');
  // Long hex ids.
  s = s.replace(/\b[0-9a-f]{10,}\b/g, '<hex>');
  // Numbers (including negative/decimals).
  s = s.replace(/-?\b\d+(?:\.\d+)?\b/g, '<num>');
  // Quoted strings.
  s = s.replace(/"[^"]*"/g, '<str>');
  s = s.replace(/'[^']*'/g, '<str>');
  // Collapse whitespace.
  s = s.replace(/\s+/g, ' ').trim();

  return s;
}

export function computeFingerprint(params: {
  service: string | null;
  level: 'ERROR' | 'FATAL';
  message: string;
}): string {
  const normalizedMessage = normalizeMessageForFingerprint(params.message);
  const service = (params.service ?? '').trim().toLowerCase() || '<unknown>';
  const input = `${service}|${params.level}|${normalizedMessage}`;
  return createHash('sha256').update(input).digest('hex');
}
