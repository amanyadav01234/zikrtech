# ZikrTech - AI-Powered Support Ticket Triage (Local Heuristics)

This is a small full-stack assignment application built with **Next.js (frontend + Tailwind CSS)** and a **Node/Express REST API (backend)**.  
The “AI” is **local, heuristic-based NLP** (no external AI APIs).

## Features

- `POST /tickets/analyze`: analyze a support ticket message, persist it, and return category/priority/signals/keywords/confidence.
- `GET /tickets`: list recent analyzed tickets (latest-first).
- Local keyword + urgency detection with a config-driven rules file.
- Unit tests for classification/priority logic.
- Ticket history UI, plus the required extra pages:
  - Home page with banner slider (images included)
  - Property detail page
  - Footer page

## Architecture (Separation of Concerns)

### Backend
- **Controller**: validates requests and formats responses
  - `backend/src/controllers/ticketController.ts`
- **Service**: orchestrates analyze + persistence
  - `backend/src/services/ticketService.ts`
- **Analyzer**: local heuristic “AI”
  - `backend/src/analyzers/ticketAnalyzer.ts`
- **Repository**: persistence via Prisma + SQLite
  - `backend/src/repositories/ticketRepository.ts`
- **Config-driven rules** (keywords/urgency/priority mapping)
  - `backend/src/config/ticketRules.json`

### Frontend
- `src/app/page.tsx`: home page + banner slider
- `src/app/tickets/page.tsx`: ticket submission + result panel + latest-first history table
- `src/app/tickets/history/page.tsx`: dedicated ticket history table
- `src/app/property/[id]/page.tsx`: property detail page with an image gallery
- `src/app/footer/page.tsx`: footer page (assignment requirement)
- Common layout:
  - `src/components/SiteHeader.tsx`
  - `src/components/SiteFooter.tsx`

## Data Model

Backend persistence uses SQLite via Prisma:

- `TicketAnalysis`
  - `message`, `category`, `priority`
  - `signals`, `urgencyKeywords`, `keywords` stored as JSON arrays
  - `confidence` as a float
  - `createdAt` for “latest-first” ordering

## Custom Classification / Prioritization Rule (Required)

**Security incident escalation rule**:

- If the ticket contains any urgency/security phrases like **`hacked`**, **`breach`**, **`compromised`**, or **`security`**, then:
  - `category` is forced to **`Account`**
  - `priority` is forced to **`P0`**
  - `signals` and `urgencyKeywords` are boosted with the matched security phrases

**Rationale**: Security incidents are time-critical and often indicate account compromise. This rule ensures the system does not “under-prioritize” security issues even if category keyword matches might be ambiguous.

You can test it with a message like:
> “URGENT: my account was hacked and there was a security breach…”

### Demo video (where to show it)
In your demo video, submit the above “hacked + breach” message from the `/tickets` page.
You should see:
`category = Account`, `priority = P0`, and `signals/urgencyKeywords` containing the security match(es).

## Setup (Local, No Docker)

### Backend
1. Go to `backend/`
2. Install deps: `npm install`
3. Create DB: `npx prisma migrate dev --name init`
4. Run server: `npm run dev`

API base:
- `http://localhost:4000`

### Frontend
1. Go to `frontend/`
2. Install deps: `npm install`
3. Ensure `.env.local` has: `NEXT_PUBLIC_API_URL=http://localhost:4000`
4. Run: `npm run dev`

UI base:
- `http://localhost:3000`

## Docker Setup (docker-compose preferred)

From repo root (`zikrtech/`):
1. `docker-compose up --build`
2. Open:
   - Frontend: `http://localhost:3000`

Notes:
- Backend uses Prisma migrations on container start.
- SQLite `dev.db` is persisted via a named Docker volume.

## Run Tests

Backend unit tests (classification + priority):
- `cd backend`
- `npm test`

## Reflection (Max 1 Page)

### Design decisions
- I separated responsibilities into controller/service/analyzer/repository to keep the analyzer logic pure and testable.
- The “AI” rules are config-driven (`ticketRules.json`) so changes to categories/urgency/priorities don’t require code edits.
- I used Prisma with SQLite for simplicity and portability. JSON arrays in the table make it easy to persist signals and keywords without creating multiple join tables.

### Trade-offs and limitations
- This heuristic approach is explainable but not as accurate as a real NLP model; it depends heavily on keyword coverage and phrase matching.
- Confidence scoring is based on relative keyword match counts rather than probabilistic ML output, so it’s best treated as a rough indicator.
- Phrase matching uses `includes()` which is fast but can miss context or handle negations poorly (e.g., “not urgent”).

### What I would improve with more time
- Add a small synonym/normalization layer (stemming, typo tolerance) to reduce missed matches.
- Add more targeted unit tests around ties and negations.
- Implement a richer confidence model (e.g., per-category weighting, penalty for conflicting signals).
- Add a lightweight UI “explanation” view that shows exactly which rules matched and how they affected priority.

