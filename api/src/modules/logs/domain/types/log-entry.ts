import type { LogLevel } from '../enums/log-level.js';

interface LogEntry {
  timestamp: Date | null;
  level: LogLevel;
  service: string | null;
  message: string;
  metadata: Record<string, unknown>;
  raw: string;
}
