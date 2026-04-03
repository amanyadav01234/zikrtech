import express from "express";
import cors from "cors";
import { ticketRouter } from "./routes/ticketRoutes.js";
export function createApp() {
    const app = express();
    app.use(cors());
    app.use(express.json({ limit: "1mb" }));
    app.get("/health", (_req, res) => res.status(200).json({ ok: true }));
    app.use("/", ticketRouter);
    return app;
}
