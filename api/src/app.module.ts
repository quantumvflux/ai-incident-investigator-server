import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LogsModule } from "./modules/logs/logs.module.js";
import { IncidentsModule } from "./modules/incidents/incidents.module.js";
import { InvestigationsModule } from "./modules/investigations/investigations.module.js";
import { DatabaseModule } from "./modules/database/database.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    LogsModule,
    IncidentsModule,
    InvestigationsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
