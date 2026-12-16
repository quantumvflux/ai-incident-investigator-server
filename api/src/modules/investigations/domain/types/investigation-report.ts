import type { z } from 'zod';
import type { investigationReportSchema } from '../schemas/investigation-report.schema.js';

export type InvestigationReport = z.infer<typeof investigationReportSchema>;

export interface InvestigationRecord extends InvestigationReport {
  id: string;
  incidentId: string;
  createdAt: Date;
  updatedAt: Date;
}
