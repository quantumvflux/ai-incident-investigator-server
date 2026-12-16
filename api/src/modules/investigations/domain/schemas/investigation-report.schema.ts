import { z } from 'zod';

export const investigationReportSchema = z.object({
  summary: z.string().min(1),
  hypotheses: z
    .array(
      z.object({
        statement: z.string().min(1),
        confidence: z.enum(['low', 'medium', 'high']),
        supportingEvidence: z
          .array(
            z.object({
              entryIndex: z.number().int().nonnegative(),
              quote: z.string().min(1),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
  possibleRootCauses: z.array(z.string().min(1)).min(1),
  suggestedActions: z.array(z.string().min(1)).min(1),
  uncertaintyNotes: z.string(),
});
