import { investigationReportSchema } from './investigation-report.schema.js';

const valid = {
  summary: 'Repeated database timeouts on api.',
  hypotheses: [
    {
      statement: 'The database connection pool may be exhausted.',
      confidence: 'medium',
      supportingEvidence: [{ entryIndex: 0, quote: 'db timeout' }],
    },
  ],
  possibleRootCauses: ['Connection pool exhaustion'],
  suggestedActions: ['Inspect pool utilization'],
  uncertaintyNotes: 'No database metrics were provided.',
};

describe('investigationReportSchema', () => {
  it('accepts a well-formed report', () => {
    expect(investigationReportSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a hypothesis without supporting evidence', () => {
    const result = investigationReportSchema.safeParse({
      ...valid,
      hypotheses: [{ ...valid.hypotheses[0], supportingEvidence: [] }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid confidence value', () => {
    const result = investigationReportSchema.safeParse({
      ...valid,
      hypotheses: [{ ...valid.hypotheses[0], confidence: 'certain' }],
    });
    expect(result.success).toBe(false);
  });
});
