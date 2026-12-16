import type { PersistedIncident } from '../../incidents/infrastructure/persistence/analysis-persistence.service.js';
import { buildInvestigationContext } from './build-investigation-context.js';
import type { InvestigationContext } from './build-investigation-context.js';
import { investigationReportSchema } from './schemas/investigation-report.schema.js';
import type { InvestigationReport } from './types/investigation-report.js';

export const INVESTIGATION_GENERATOR = Symbol('INVESTIGATION_GENERATOR');

export interface InvestigationGenerator {
  generate(context: InvestigationContext): Promise<unknown>;
}

export class InvalidInvestigationReportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidInvestigationReportError';
  }
}

function validateEvidence(report: InvestigationReport, context: InvestigationContext): void {
  const validIndexes = new Set(context.evidence.map((item) => item.entryIndex));
  for (const hypothesis of report.hypotheses) {
    for (const evidence of hypothesis.supportingEvidence) {
      if (!validIndexes.has(evidence.entryIndex)) {
        throw new InvalidInvestigationReportError(
          `Hypothesis references unknown evidence index ${evidence.entryIndex}.`,
        );
      }
    }
  }
}

/**
 * Pure use-case: builds the incident context, asks a generator for a report,
 * validates the response and rejects reports with unsupported evidence.
 */
export async function investigateIncident(
  incident: PersistedIncident,
  generator: InvestigationGenerator,
): Promise<InvestigationReport> {
  const context = buildInvestigationContext(incident);
  const candidate = await generator.generate(context);
  const parsed = investigationReportSchema.safeParse(candidate);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new InvalidInvestigationReportError(
      firstIssue ? `${firstIssue.path.join('.')}: ${firstIssue.message}` : 'Invalid investigation report.',
    );
  }

  validateEvidence(parsed.data, context);
  return parsed.data;
}
