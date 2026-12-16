import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../generated/prisma/client.js';
import type { AnalyzeLogsResult } from '../../application/analyze-logs.js';
import { PrismaService } from '../../../database/prisma.service.js';

export interface PersistedAnalysis {
  batchId: string;
  incidentIds: string[];
}

export interface PersistedIncidentEntry {
  entryIndex: number;
  timestamp: Date | null;
  level: string;
  service: string | null;
  message: string;
  metadata: unknown;
  raw: string;
}

export interface PersistedIncident {
  id: string;
  fingerprint: string;
  normalizedMessage: string;
  service: string | null;
  level: string;
  severity: string;
  occurrences: number;
  firstSeen: Date | null;
  lastSeen: Date | null;
  entries: PersistedIncidentEntry[];
}

@Injectable()
export class AnalysisPersistenceService {
  constructor(private readonly prisma: PrismaService) {}

  async saveAnalysis(result: AnalyzeLogsResult): Promise<PersistedAnalysis> {
    return this.prisma.client.$transaction(async (tx) => {
      const batch = await tx.logBatch.create({
        data: {
          sourceFormat: result.sourceFormat,
          totalRecords: result.summary.totalRecords,
          parsedCount: result.summary.parsedCount,
          failedCount: result.summary.failedCount,
          skippedEmptyCount: result.summary.skippedEmptyCount,
          errorsByCode: result.summary.errorsByCode as unknown as Prisma.InputJsonValue,
        },
      });

      const entryIds: string[] = [];
      for (let i = 0; i < result.parse.entries.length; i++) {
        const entry = result.parse.entries[i];
        const created = await tx.logEntry.create({
          data: {
            batchId: batch.id,
            entryIndex: i,
            timestamp: entry.timestamp,
            level: entry.level,
            sourceLevel: entry.sourceLevel,
            service: entry.service,
            message: entry.message,
            metadata: entry.metadata as unknown as Prisma.InputJsonValue,
            raw: entry.raw,
          },
        });
        entryIds.push(created.id);
      }

      const incidentIds: string[] = [];
      for (const incident of result.detection.incidents) {
        const created = await tx.incident.create({
          data: {
            batchId: batch.id,
            fingerprint: incident.fingerprint,
            normalizedMessage: incident.normalizedMessage,
            service: incident.service,
            level: incident.level,
            severity: incident.severity,
            occurrences: incident.occurrences,
            firstSeen: incident.firstSeen,
            lastSeen: incident.lastSeen,
            entries: {
              create: incident.timeline.map((point) => ({ entryId: entryIds[point.entryIndex] })),
            },
          },
        });
        incidentIds.push(created.id);
      }

      return { batchId: batch.id, incidentIds };
    });
  }

  async listIncidents() {
    return this.prisma.client.incident.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fingerprint: true,
        normalizedMessage: true,
        service: true,
        level: true,
        severity: true,
        occurrences: true,
        firstSeen: true,
        lastSeen: true,
        createdAt: true,
      },
    });
  }

  async getIncident(id: string): Promise<PersistedIncident | null> {
    const incident = await this.prisma.client.incident.findUnique({
      where: { id },
      include: {
        entries: {
          include: { entry: true },
          orderBy: { entry: { entryIndex: 'asc' } },
        },
      },
    });
    if (!incident) return null;

    return {
      id: incident.id,
      fingerprint: incident.fingerprint,
      normalizedMessage: incident.normalizedMessage,
      service: incident.service,
      level: incident.level,
      severity: incident.severity,
      occurrences: incident.occurrences,
      firstSeen: incident.firstSeen,
      lastSeen: incident.lastSeen,
      entries: incident.entries.map(({ entry }) => ({
        entryIndex: entry.entryIndex,
        timestamp: entry.timestamp,
        level: entry.level,
        service: entry.service,
        message: entry.message,
        metadata: entry.metadata,
        raw: entry.raw,
      })),
    };
  }
}
