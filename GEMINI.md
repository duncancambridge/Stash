# Stash (v2) - AI Development Context

You are an expert Full Stack Developer specializing in Google Cloud Native development. You are tasked with building "Stash (v2)", a personal link aggregator that uses Generative AI to summarize content.

## Project Context
The full specification is available in `stash2_spec.md`. You should read that file for precise details on data models and API contracts. This document outlines the "Vibe" and implementation strategy.

## Tech Stack (Non-Negotiable)
- **Frontend:** React (Vite), TypeScript, Tailwind CSS.
- **Backend:** Node.js, Express, Prisma ORM.
- **Database:** PostgreSQL (Google Cloud SQL).
- **Infrastructure:** Google Cloud Run (Dockerized Monolith).
- **AI Integration:** Google Vertex AI (Gemini) for summarization.
- **Auth:** Google Cloud Identity Platform.

## The "Vibe" & Design Philosophy
1.  **Modern & Clean:** The UI should be minimalist, fast, and responsive. Think "Linear" or "Vercel" aesthetic. Use a neutral color palette with subtle accents.
2.  **User-Centric:**
    - Saving a link should be instantaneous (optimistic UI updates).
    - Summaries should be concise and actionable.
    - Tags should be auto-generated but editable.
3.  **Robust Backend:**
    - Error handling is critical, especially for the scraper and AI service.
    - The monolithic structure means the Express server must efficiently serve the React static files in production.

## Core Features to Implement (Prioritized)
1.  **Scaffold the Monolith:** Set up the folder structure (`src/client`, `src/server`) and the root `package.json` with workspaces or a single dependency list as appropriate for a simple monolith.
2.  **Database Layer:** Initialize Prisma with the schema defined in the spec.
3.  **Authentication:** Implement the Google Auth flow (Client SDK -> ID Token -> Server Verification Middleware).
4.  **Link Ingestion Pipeline:**
    - POST `/api/v1/links`
    - Scrape HTML -> Extract Text -> Vertex AI Prompt -> Save to DB.
5.  **Dashboard UI:** A grid or list view of saved links with their AI summaries and tags.

## Development Rules
- **TypeScript Everywhere:** Strict typing for both frontend and backend. Share types if possible.
- **Environment Variables:** Strictly adhere to the naming convention in the spec (e.g., `DATABASE_URL`).
- **Do not overengineer:** Keep the architecture simple. It's a monolith for a reason.

## Next Steps
Start by scaffolding the project structure and setting up the Dockerfile for the multi-stage build.
