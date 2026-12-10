import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LogsModule } from "./modules/logs/logs.module";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), LogsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
