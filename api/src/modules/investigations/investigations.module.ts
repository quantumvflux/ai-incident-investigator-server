import { Module } from '@nestjs/common';
import { IncidentsModule } from '../incidents/incidents.module.js';
import { INVESTIGATION_GENERATOR } from './domain/investigate-incident.js';
import { InvestigationsController } from './infrastructure/http/investigations.controller.js';
import { OpenAiInvestigationGenerator } from './infrastructure/openai/openai-investigation-generator.js';
import { InvestigationRepository } from './infrastructure/persistence/investigation-repository.js';

@Module({
  imports: [IncidentsModule],
  controllers: [InvestigationsController],
  providers: [
    InvestigationRepository,
    { provide: INVESTIGATION_GENERATOR, useClass: OpenAiInvestigationGenerator },
  ],
  exports: [InvestigationRepository],
})
export class InvestigationsModule {}
