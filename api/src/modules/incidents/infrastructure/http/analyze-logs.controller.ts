import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { analyzeLogs } from '../../application/analyze-logs.js';
import type { AnalyzeLogsResult } from '../../application/analyze-logs.js';
import { parseAnalyzeLogsRequest } from './analyze-logs.request.js';

@ApiTags('logs')
@Controller('logs')
export class AnalyzeLogsController {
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
      },
    },
  })
  analyze(@Body() body: unknown): AnalyzeLogsResult {
    const parsed = parseAnalyzeLogsRequest(body);
    if (!parsed.ok) {
      throw new BadRequestException({
        message: 'Invalid analyze logs request.',
        issues: parsed.issues,
      });
    }

    return analyzeLogs(parsed.request.content, parsed.request.format);
  }
}
