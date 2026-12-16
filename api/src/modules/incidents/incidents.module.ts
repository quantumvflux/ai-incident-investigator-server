import { Module } from '@nestjs/common';
import { AnalyzeLogsController } from './infrastructure/http/analyze-logs.controller.js';

@Module({
  controllers: [AnalyzeLogsController],
  providers: [],
  exports: [],
})
export class IncidentsModule {}
