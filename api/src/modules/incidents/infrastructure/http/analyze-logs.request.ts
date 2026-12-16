import { z } from 'zod';

export const analyzeLogsRequestSchema = z.object({
  format: z.enum(['text', 'json', 'jsonl']),
  content: z.string(),
  persist: z.boolean().optional().default(false),
});

export type AnalyzeLogsRequest = z.infer<typeof analyzeLogsRequestSchema>;

export interface AnalyzeLogsRequestIssue {
  path: string;
  message: string;
}

export type AnalyzeLogsRequestParseResult =
  | { ok: true; request: AnalyzeLogsRequest }
  | { ok: false; issues: AnalyzeLogsRequestIssue[] };

/** Validates the HTTP boundary with Zod; parsing errors themselves stay tolerant. */
export function parseAnalyzeLogsRequest(input: unknown): AnalyzeLogsRequestParseResult {
  const parsed = analyzeLogsRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    };
  }

  return { ok: true, request: parsed.data };
}
