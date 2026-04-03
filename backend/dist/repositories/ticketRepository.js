import { prisma } from "../lib/prisma.js";
export async function createTicketAnalysis(analysis, message) {
    return prisma.ticketAnalysis.create({
        data: {
            message,
            category: analysis.category,
            priority: analysis.priority,
            signals: analysis.signals,
            urgencyKeywords: analysis.urgencyKeywords,
            keywords: analysis.keywords,
            confidence: analysis.confidence
        }
    });
}
export async function listTicketAnalyses(limit) {
    return prisma.ticketAnalysis.findMany({
        orderBy: { createdAt: "desc" },
        take: limit
    });
}
