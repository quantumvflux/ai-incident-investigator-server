import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import type { InvestigationContext } from '../../domain/build-investigation-context.js';
import type { InvestigationGenerator } from '../../domain/investigate-incident.js';
import { investigationReportSchema } from '../../domain/schemas/investigation-report.schema.js';

const SYSTEM_PROMPT = [
  'You investigate software incidents using only the provided structured context.',
  'Distinguish observed facts from inferred explanations. Never claim a confirmed root cause.',
  'Every hypothesis must cite at least one evidence entryIndex from the context.',
  'If the context is incomplete, say so explicitly in uncertaintyNotes.',
  'Do not invent log entries, timestamps, services, or error codes.',
].join(' ');

@Injectable()
export class OpenAiInvestigationGenerator implements InvestigationGenerator {
  private readonly client: OpenAI | null;
  private readonly model: string;

  constructor(config: ConfigService) {
    const apiKey = (config.get<string>('OPENAI_API_KEY') ?? '').trim();
    const configuredModel = (config.get<string>('OPENAI_MODEL') ?? '').trim();
    this.model = configuredModel.length > 0 ? configuredModel : 'gpt-4o-mini';
    this.client = apiKey.length > 0 ? new OpenAI({ apiKey }) : null;
  }

  async generate(context: InvestigationContext): Promise<unknown> {
    if (!this.client) {
      throw new ServiceUnavailableException('OPENAI_API_KEY is not configured.');
    }

    try {
      const response = await this.client.responses.parse({
        model: this.model,
        instructions: SYSTEM_PROMPT,
        input: JSON.stringify(context),
        text: {
          format: zodTextFormat(investigationReportSchema, 'investigation_report'),
        },
      });

      if (!response.output_parsed) {
        throw new Error('The model returned no structured output.');
      }
      return response.output_parsed;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      const message = error instanceof Error ? error.message : 'Unknown provider error.';
      throw new BadGatewayException(`Investigation provider failed: ${message}`);
    }
  }
}
