import { Module } from '@nestjs/common';
import { parsePlainTextLog } from './parsers/plain-text.parser.js';

@Module({
  providers: [],
  exports: [],
})
export class LogsModule {
  /**
   * Temporary helper export for Phase 1 minimal setup.
   * Will likely be replaced by a service/use-case in later phases.
   */
  static parsePlainTextLog = parsePlainTextLog;
}
