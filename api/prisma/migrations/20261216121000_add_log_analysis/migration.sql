-- CreateTable
CREATE TABLE "LogBatch" (
    "id" TEXT NOT NULL,
    "sourceFormat" TEXT NOT NULL,
    "totalRecords" INTEGER NOT NULL,
    "parsedCount" INTEGER NOT NULL,
    "failedCount" INTEGER NOT NULL,
    "skippedEmptyCount" INTEGER NOT NULL,
    "errorsByCode" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogEntry" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "entryIndex" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3),
    "level" TEXT NOT NULL,
    "sourceLevel" TEXT,
    "service" TEXT,
    "message" TEXT NOT NULL,
    "metadata" JSONB NOT NULL,
    "raw" TEXT NOT NULL,

    CONSTRAINT "LogEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Incident" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "normalizedMessage" TEXT NOT NULL,
    "service" TEXT,
    "level" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "occurrences" INTEGER NOT NULL,
    "firstSeen" TIMESTAMP(3),
    "lastSeen" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentEntry" (
    "incidentId" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,

    CONSTRAINT "IncidentEntry_pkey" PRIMARY KEY ("incidentId","entryId")
);

-- CreateIndex
CREATE INDEX "LogEntry_batchId_idx" ON "LogEntry"("batchId");

-- CreateIndex
CREATE UNIQUE INDEX "LogEntry_batchId_entryIndex_key" ON "LogEntry"("batchId", "entryIndex");

-- CreateIndex
CREATE INDEX "Incident_batchId_idx" ON "Incident"("batchId");

-- CreateIndex
CREATE INDEX "Incident_fingerprint_idx" ON "Incident"("fingerprint");

-- CreateIndex
CREATE INDEX "IncidentEntry_entryId_idx" ON "IncidentEntry"("entryId");

-- AddForeignKey
ALTER TABLE "LogEntry" ADD CONSTRAINT "LogEntry_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "LogBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "LogBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentEntry" ADD CONSTRAINT "IncidentEntry_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentEntry" ADD CONSTRAINT "IncidentEntry_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "LogEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
