interface LogEntry {
  timestamp: Date | null;
  level: LogLevel;
  service: string | null;
  message: string;
  metadata: Record<string, unknown>;
  raw: string;
}
