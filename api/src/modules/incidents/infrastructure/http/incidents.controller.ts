import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalysisPersistenceService } from '../persistence/analysis-persistence.service.js';

@ApiTags('incidents')
@Controller('incidents')
export class IncidentsController {
  constructor(private readonly persistence: AnalysisPersistenceService) {}

  @Get()
  @ApiOperation({ summary: 'List persisted incidents' })
  async list() {
    return this.persistence.listIncidents();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a persisted incident with its timeline entries' })
  async detail(@Param('id') id: string) {
    const incident = await this.persistence.getIncident(id);
    if (!incident) {
      throw new NotFoundException(`Incident ${id} not found.`);
    }
    return incident;
  }
}
