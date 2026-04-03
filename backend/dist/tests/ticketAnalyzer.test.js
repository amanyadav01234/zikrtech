import { analyzeTicket } from "../analyzers/ticketAnalyzer.js";
describe("ticketAnalyzer", () => {
    test("security custom rule forces Account/P0", () => {
        const result = analyzeTicket("URGENT: My account was hacked and there was a security breach. Please help!");
        expect(result.category).toBe("Account");
        expect(result.priority).toBe("P0");
        expect(result.signals).toContain("security");
        expect(result.urgencyKeywords.length).toBeGreaterThan(0);
        expect(result.confidence).toBeGreaterThan(0.4);
    });
    test("refund signals classify as Billing with higher priority", () => {
        const result = analyzeTicket("I was charged twice for my subscription. I need a refund requested ASAP.");
        expect(result.category).toBe("Billing");
        // Our heuristic maps urgent signals + refund keywords to high priority.
        expect(["P0", "P1"]).toContain(result.priority);
        expect(result.keywords.some((k) => k.includes("refund") || k.includes("charged"))).toBe(true);
    });
    test("feature request defaults to low priority", () => {
        const result = analyzeTicket("I would like a new feature: add dark mode for the dashboard.");
        expect(result.category).toBe("Feature Request");
        expect(result.priority).toBe("P3");
    });
    test("urgency outage yields Technical/P0", () => {
        const result = analyzeTicket("Service outage right now. The app is down and customers cannot login. ASAP please.");
        expect(result.priority).toBe("P0");
        expect(["Technical", "Account"]).toContain(result.category);
        expect(result.urgencyKeywords.length).toBeGreaterThan(0);
    });
});
