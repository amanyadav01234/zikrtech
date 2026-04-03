-- CreateTable
CREATE TABLE "TicketAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "message" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "signals" JSONB NOT NULL,
    "urgencyKeywords" JSONB NOT NULL,
    "keywords" JSONB NOT NULL,
    "confidence" REAL NOT NULL
);
