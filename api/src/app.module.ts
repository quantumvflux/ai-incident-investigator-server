import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LogsModule } from "./modules/logs/logs.module.js";
import { IncidentsModule } from "./modules/incidents/incidents.module.js";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), LogsModule, IncidentsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
