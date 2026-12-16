import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { analyzeLogs } from '../../application/analyze-logs.js';
import type { AnalyzeLogsResult } from '../../application/analyze-logs.js';
import { AnalysisPersistenceService } from '../persistence/analysis-persistence.service.js';
import type { PersistedAnalysis } from '../persistence/analysis-persistence.service.js';
import { parseAnalyzeLogsRequest } from './analyze-logs.request.js';

export interface AnalyzeLogsResponse extends AnalyzeLogsResult {
  persistence?: PersistedAnalysis;
}

@ApiTags('logs')
@Controller('logs')
export class AnalyzeLogsController {
  constructor(private readonly persistence: AnalysisPersistenceService) {}

  @Post('analyze')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Parse logs and detect deterministic incidents' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['format', 'content'],
      properties: {
        format: { type: 'string', enum: ['text', 'json', 'jsonl'] },
        content: { type: 'string' },
        persist: { type: 'boolean', default: false },
      },
    },
  })
  async analyze(@Body() body: unknown): Promise<AnalyzeLogsResponse> {
    const parsed = parseAnalyzeLogsRequest(body);
    if (!parsed.ok) {
      throw new BadRequestException({
        message: 'Invalid analyze logs request.',
        issues: parsed.issues,
      });
    }

    const result = analyzeLogs(parsed.request.content, parsed.request.format);
    if (!parsed.request.persist) {
      return result;
    }

    const persistence = await this.persistence.saveAnalysis(result);
    return { ...result, persistence };
  }
}
