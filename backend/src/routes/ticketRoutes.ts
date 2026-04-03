import { Router } from "express";
import { analyzeTicketController, listTicketsController } from "../controllers/ticketController.js";

export const ticketRouter = Router();

// Assignment endpoints (REST)
ticketRouter.post("/tickets/analyze", analyzeTicketController);
ticketRouter.get("/tickets", listTicketsController);

