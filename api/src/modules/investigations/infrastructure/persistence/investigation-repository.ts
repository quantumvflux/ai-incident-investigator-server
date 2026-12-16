import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../database/prisma.service.js';
import type { InvestigationRecord, InvestigationReport } from '../../domain/types/investigation-report.js';

type ReportData = {
  summary: string;
  hypotheses: InvestigationReport['hypotheses'];
  possibleRootCauses: InvestigationReport['possibleRootCauses'];
  suggestedActions: InvestigationReport['suggestedActions'];
  uncertaintyNotes: string;
};

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function toRecord(row: {
  id: string;
  incidentId: string;
  summary: string;
  hypotheses: Prisma.JsonValue;
  possibleRootCauses: Prisma.JsonValue;
  suggestedActions: Prisma.JsonValue;
  uncertaintyNotes: string;
  createdAt: Date;
  updatedAt: Date;
}): InvestigationRecord {
  return {
    id: row.id,
    incidentId: row.incidentId,
    summary: row.summary,
    hypotheses: row.hypotheses as unknown as InvestigationReport['hypotheses'],
    possibleRootCauses: row.possibleRootCauses as unknown as InvestigationReport['possibleRootCauses'],
    suggestedActions: row.suggestedActions as unknown as InvestigationReport['suggestedActions'],
    uncertaintyNotes: row.uncertaintyNotes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class InvestigationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(incidentId: string, report: ReportData): Promise<InvestigationRecord> {
    const data = {
      summary: report.summary,
      hypotheses: toJsonValue(report.hypotheses),
      possibleRootCauses: toJsonValue(report.possibleRootCauses),
      suggestedActions: toJsonValue(report.suggestedActions),
      uncertaintyNotes: report.uncertaintyNotes,
    };

    const row = await this.prisma.client.investigation.upsert({
      where: { incidentId },
      create: { incidentId, ...data },
      update: data,
    });
    return toRecord(row);
  }

  async findByIncident(incidentId: string): Promise<InvestigationRecord | null> {
    const row = await this.prisma.client.investigation.findUnique({ where: { incidentId } });
    return row ? toRecord(row) : null;
  }
}
