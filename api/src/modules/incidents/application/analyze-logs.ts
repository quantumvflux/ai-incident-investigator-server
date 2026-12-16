import { parseLogsByFormat } from '../../logs/parsers/parse-logs-by-format.js';
import type { LogSourceFormat } from '../../logs/domain/enums/log-source-format.js';
import type { ParsingResult } from '../../logs/domain/types/parsing-result.js';
import { detectIncidents } from '../domain/detect-incidents.js';
import type { IncidentDetectionResult } from '../domain/types/incident-detection-result.js';

export interface AnalyzeLogsResult {
  sourceFormat: LogSourceFormat;
  summary: ParsingResult['summary'];
  parse: ParsingResult['parse'];
  detection: IncidentDetectionResult;
}

/**
 * Pure use-case combining Phase 1 parsing/normalization with Phase 2
 * deterministic incident detection. No NestJS/DI, no database, no IO.
 */
export function analyzeLogs(input: string, format: LogSourceFormat): AnalyzeLogsResult {
  const parsing = parseLogsByFormat(input, format);
  const detection = detectIncidents(parsing.parse.entries);

  return {
    sourceFormat: parsing.sourceFormat,
    summary: parsing.summary,
    parse: parsing.parse,
    detection,
  };
}
