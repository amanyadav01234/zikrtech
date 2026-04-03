import { z } from "zod";
import { analyzeAndPersistTicket, listRecentTickets } from "../services/ticketService.js";
const AnalyzeBodySchema = z.object({
    message: z
        .string()
        .min(3, "Message is too short")
        .max(5000, "Message is too long")
});
export async function analyzeTicketController(req, res) {
    try {
        const parsed = AnalyzeBodySchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                error: "Invalid request body",
                details: parsed.error.flatten()
            });
        }
        const { message } = parsed.data;
        const result = await analyzeAndPersistTicket(message);
        return res.status(201).json(result);
    }
    catch (err) {
        return res.status(500).json({
            error: "Failed to analyze ticket"
        });
    }
}
export async function listTicketsController(req, res) {
    try {
        const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));
        const results = await listRecentTickets(limit);
        return res.status(200).json(results);
    }
    catch (err) {
        return res.status(500).json({
            error: "Failed to fetch tickets"
        });
    }
}
