import { analyzeTicket } from "../analyzers/ticketAnalyzer.js";
import { createTicketAnalysis, listTicketAnalyses } from "../repositories/ticketRepository.js";
export async function analyzeAndPersistTicket(message) {
    const analysis = analyzeTicket(message);
    const created = await createTicketAnalysis(analysis, message);
    return {
        id: created.id,
        ...analysis
    };
}
export async function listRecentTickets(limit) {
    return listTicketAnalyses(limit);
}
