
# Stash (v2) - Application Specification
**File:** `stash2_spec.md`
**Type:** Personal Link Aggregator
**Architecture:** Google Cloud Native Monolith on Cloud Run

## 1. Overview
Stash is a web application designed to save, categorize, and summarize web links. 
**Key Differentiator:** When a user saves a link, the application automatically scrapes the content and uses Generative AI to create a concise summary and auto-generate relevant tags.

## 2. Tech Stack Requirements

### Architecture
* **Type:** Monolithic (Frontend served by Backend).
* **Hosting:** Google Cloud Run (Serverless Container).
* **Containerization:** Docker.

### Frontend
* **Framework:** React 18+ (initialized via Vite).
* **Language:** TypeScript (TSX).
* **Auth SDK:** `google-auth-library` (strictly for client-side interaction with Google Cloud Identity Platform).
* **Styling:** Tailwind CSS.

### Backend
* **Runtime:** Node.js (LTS).
* **Framework:** Express.js.
* **Role:** 1. Serves the React static build (`dist/`) in production.
    2. Provides REST API endpoints (`/api/v1/...`).
* **Auth Validation:** `google-auth-library` to verify Bearer tokens (ID Tokens) sent from the frontend.

### Database & ORM
* **Database:** PostgreSQL hosted on Google Cloud SQL.
* **ORM:** Prisma.
* **Connection:** Standard TCP on port 5432 using the Cloud SQL instance's **Private IP** (VPC peering required).

### AI & Processing
* **Summarization:** Google Vertex AI (Gemini API) or comparable LLM integration via Node.js sdk.
* **Scraping:** `jsdom`, `cheerio`, or `puppeteer` (headless) to extract article text.

---

## 3. Data Models (Prisma Schema)

```prisma
// schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  createdAt DateTime @default(now())
  links     Link[]
}

model Link {
  id          String   @id @default(uuid())
  url         String
  title       String?
  summary     String?  @db.Text
  tags        String[] // Array of strings for tags
  createdAt   DateTime @default(now())
  isRead      Boolean  @default(false)
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  
  @@index([userId])
}
````

-----

## 4\. Authentication Flow (Google Cloud Identity Platform)

1.  **Client-Side (React):**

      * User clicks "Sign In with Google".
      * App uses GCIP to authenticate.
      * App retrieves the `idToken` (JWT).
      * This token is attached to the `Authorization` header (`Bearer <token>`) for all API requests.

2.  **Server-Side (Express Middleware):**

      * Intercepts requests to `/api/*`.
      * Extracts token from header.
      * Uses `google-auth-library` to verify the token signature.
      * Extracts `email`/`sub` (user ID) from the decoded token.
      * Upserts the `User` in PostgreSQL via Prisma to ensure a local record exists.

-----

## 5\. API Endpoints

### Base URL: `/api/v1`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/links` | Fetch all links for the authenticated user. Support pagination or infinite scroll. |
| **POST** | `/links` | **Core Feature.** Accepts `{ url }`. <br>1. Scrapes URL HTML.<br>2. Cleans text.<br>3. Sends text to LLM (Vertex AI) for summary + tags.<br>4. Saves to DB. |
| **DELETE**| `/links/:id` | Delete a specific link. |
| **PATCH** | `/links/:id` | Update read status (mark as read/unread). |

-----

## 6\. Project Structure

```text
stash-monolith/
├── Dockerfile              # Multi-stage build (builds UI, then copies to Node image)
├── package.json            # Root dependencies
├── prisma/
│   └── schema.prisma       # DB Schema
├── src/
│   ├── client/             # React Vite App
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── main.tsx
│   │   └── App.tsx
│   └── server/             # Express App
│       ├── index.ts        # Entry point
│       ├── middleware/     # Auth middleware
│       ├── routes/         # API routes
│       └── services/       # Scraper & AI logic
└── tsconfig.json
```

-----

## 7\. Deployment Configuration

### Dockerfile Strategy

The Dockerfile must perform a multi-stage build to keep the image lean:

1.  **Build Stage:** Install dependencies, generate Prisma client, build React frontend (`vite build`).
2.  **Production Stage:** Copy `dist/` folder from React build to server, copy server code, install only production deps. Start `node dist/server/index.js`.

### Environment Variables

These must be set in Google Cloud Run (Runtime environment variables):

```bash
# Application
NODE_ENV=production
PORT=8080

# Database (Private IP connection)
# URL format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:5432/${DB_NAME}"

# Authentication
GOOGLE_CLOUD_PROJECT="your-project-id"
```

### Infrastructure Requirements

1.  **VPC Connector:** Required for Cloud Run to reach the Cloud SQL Private IP.
2.  **Cloud SQL Auth Proxy (Optional Dev):** For local development connectivity.
3.  **Vertex AI API:** Must be enabled in the Google Cloud Project for the summarization feature.

