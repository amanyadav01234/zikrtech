import { analyzeTicket } from "../analyzers/ticketAnalyzer.js";
import { createTicketAnalysis, listTicketAnalyses } from "../repositories/ticketRepository.js";
import type { TicketAnalysis } from "../analyzers/ticketAnalyzer.js";

export type AnalyzeTicketResult = TicketAnalysis & { id?: string | number };

export async function analyzeAndPersistTicket(message: string): Promise<AnalyzeTicketResult> {
  const analysis = analyzeTicket(message);
  const created = await createTicketAnalysis(analysis, message);
  return {
    id: created.id,
    ...analysis
  };
}

export async function listRecentTickets(limit: number) {
  return listTicketAnalyses(limit);
}

