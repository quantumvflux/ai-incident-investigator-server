import {
  BadGatewayException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalysisPersistenceService } from '../../../incidents/infrastructure/persistence/analysis-persistence.service.js';
import {
  INVESTIGATION_GENERATOR,
  InvalidInvestigationReportError,
  investigateIncident,
} from '../../domain/investigate-incident.js';
import type { InvestigationGenerator } from '../../domain/investigate-incident.js';
import { InvestigationRepository } from '../persistence/investigation-repository.js';

@ApiTags('investigations')
@Controller('incidents')
export class InvestigationsController {
  constructor(
    private readonly incidents: AnalysisPersistenceService,
    private readonly repository: InvestigationRepository,
    @Inject(INVESTIGATION_GENERATOR) private readonly generator: InvestigationGenerator,
  ) {}

  @Post(':id/investigate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate and persist an AI investigation for an incident' })
  async investigate(@Param('id') id: string) {
    const incident = await this.incidents.getIncident(id);
    if (!incident) {
      throw new NotFoundException(`Incident ${id} not found.`);
    }

    try {
      const report = await investigateIncident(incident, this.generator);
      return await this.repository.save(id, report);
    } catch (error) {
      if (error instanceof InvalidInvestigationReportError) {
        throw new BadGatewayException(error.message);
      }
      throw error;
    }
  }

  @Get(':id/investigation')
  @ApiOperation({ summary: 'Get the persisted investigation for an incident' })
  async investigation(@Param('id') id: string) {
    const investigation = await this.repository.findByIncident(id);
    if (!investigation) {
      throw new NotFoundException(`Investigation for incident ${id} not found.`);
    }
    return investigation;
  }
}
