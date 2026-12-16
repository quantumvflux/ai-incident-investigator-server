import { Module } from '@nestjs/common';
import { AnalyzeLogsController } from './infrastructure/http/analyze-logs.controller.js';
import { IncidentsController } from './infrastructure/http/incidents.controller.js';
import { AnalysisPersistenceService } from './infrastructure/persistence/analysis-persistence.service.js';

@Module({
  controllers: [AnalyzeLogsController, IncidentsController],
  providers: [AnalysisPersistenceService],
  exports: [AnalysisPersistenceService],
})
export class IncidentsModule {}
