# FPlan.md – Refined Project Plan

## 1. Vision & Core Objectives
- Build a production‑ready, AI‑powered “Career & Client Hunting Company” SaaS.
- Enable a solo developer to:
  - Find remote jobs, internships, and freelance clients.
  - Generate tailored resumes, cover letters, and proposals.
  - Track applications with a Kanban board.
  - Manage AI agents that act as CEO, Recruiter, HR, Lead Generator, and Outreach.
- Design a **provider‑agnostic AI layer** so any LLM provider (Gemini, OpenRouter, OpenAI, future) can be swapped dynamically.

## 2. Tech Stack (unchanged)
| Layer | Tools |
|------|-------|
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Auth | JWT |
| AI/Automation | Modular AI Agent System, Workflow‑ready architecture |
| Deployment | Frontend → Vercel; Backend → Render/Railway |

## 3. Detailed Folder Structure

### Backend (`backend/`)
```
src/
├─ api/                # Route controllers
│   ├─ auth.js
│   ├─ jobs.js
│   ├─ internships.js
│   ├─ leads.js
│   ├─ resume.js
│   ├─ coverLetter.js
│   ├─ proposals.js
│   └─ agents.js
├─ models/             # Mongoose schemas
│   ├─ User.js
│   ├─ Job.js
│   ├─ Internship.js
│   ├─ Lead.js
│   ├─ Application.js
│   ├─ Agent.js
│   └─ AISettings.js
├─ providers/          # AI provider abstraction
│   ├─ index.js        # Unified generateAIResponse()
│   ├─ openai.provider.js
│   ├─ openrouter.provider.js
│   └─ gemini.provider.js
├─ middleware/         # Auth, error handling, rate limiting
├─ config/             # DB, env loading, provider priority config
├─ utils/              # Helpers (scoring, formatting, validation)
├─ routes/             # Express router composition
├─ app.js
└─ server.js
```

### Frontend (`frontend/`)
```
src/
├─ api/                # Axios wrappers for each backend endpoint
├─ components/         # Reusable UI (cards, tables, modals, search)
├─ pages/              # Route‑level pages (Dashboard, JobFinder, InternshipFinder, LeadGenerator, ResumeTailor, CoverLetterGen, ProposalGen, Tracker, AgentManager, Settings)
├─ store/              # State management (applications, leads, agents)
├─ utils/              # Frontend helpers (validation, formatting)
├─ hooks/              # Custom hooks (useAI, useAuth, useSearch)
├─ App.jsx
└─ main.jsx
```

## 4. Database Models (key fields)

| Model | Important Fields |
|-------|------------------|
| **User** | `email`, `password`, `role`, `createdAt` |
| **Job** | `title`, `company`, `techStack[]`, `experienceLevel`, `remoteOnly` (bool), `type` (internship/full‑time), `description`, `url` |
| **Internship** | Same as Job + `level` (beginner, mid) |
| **Lead** | `companyName`, `website`, `email`, `niche`, `notes`, `websiteDetected` (bool), `websiteAge` (days), `score` (int) |
| **Application** | `jobId`, `leadId`, `status` (applied/interview/rejected/accepted), `stage`, `updatedAt` |
| **Agent** | `name`, `role`, `goal`, `promptTemplate`, `provider` (enum), `model`, `temperature`, `active` |
| **AISettings** | `openaiKey`, `openrouterKey`, `geminiKey`, `defaultProvider`, `fallbackOrder` |
| **Resume** | `userId`, `rawText`, `optimizedText`, `createdAt` |

## 5. AI Provider System (Enhanced)

### 5.1 Unified Interface
```js
// providers/index.js
async function generateAIResponse({provider, model, prompt, systemPrompt, temperature, ...ext}) {
  // provider dispatch logic
}
module.exports = { generateAIResponse };
```

### 5.2 Provider Files
- Each file implements `generateResponse({prompt, systemPrompt, temperature})` and exports it.
- Providers expose provider‑specific options (e.g., `maxTokens`, `topP`).

### 5.3 Automatic Selection & Fallback
1. **Priority order** (configurable in `config/providerPriority.js`):
   - OpenAI (primary)
   - OpenRouter
   - Gemini (fallback)
2. **Fallback logic** – on any error (`API_KEY_MISSING`, `RATE_LIMIT_EXCEEDED`, `INTERNAL_ERROR`) the dispatcher automatically retries with the next provider in the list.
3. **Manual selection** – UI lets users override the auto‑selected provider; persisted in `AISettings`.

### 5.4 Env‑Variable Handling
- `process.env.OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `GEMINI_API_KEY` loaded via `config/config.js`.
- Keys stored **encrypted** in DB for production; `.env.example` provided for local dev.

## 6. Core Feature APIs (Sample Endpoints)

| Feature | Method | URL | Brief |
|---------|--------|-----|-------|
| Dashboard stats | `GET` | `/api/dashboard/stats` | Returns summary counts |
| Search remote jobs | `GET` | `/api/jobs/search?tech=react&remote=true` | Query params for filters |
| Internship search | `GET` | `/api/internships/search` | Similar to jobs |
| Lead search | `GET` | `/api/leads/search?niche=saas` | |
| Optimize resume | `POST` | `/api/resume/optimize` | Body: `{resumeText, jobDesc}` |
| Generate cover letter | `POST` | `/api/cover-letter/generate` | Body: `{jobDesc, tone}` |
| Generate proposal | `POST` | `/api/proposals/generate` | Body: `{lead, tone}` |
| Application tracker | `GET` | `/api/applications` | |
| Agent management | `POST/PUT/DELETE` | `/api/agents` | |

## 7. Authentication
- JWT issued on `/api/auth/login`; includes `role`.
- Protected routes use `authMiddleware`.
- Refresh tokens stored in HttpOnly cookie.

## 8. Error Handling & Logging
- Central error‑middleware returns JSON `{error: "...", code}` with appropriate status.
- Structured logging (JSON) sent to stdout → captured by cloud provider logs.
- Request/response tracing IDs for debugging.

## 9. Testing Strategy
- **Unit**: Jest + Supertest for controllers & utils.
- **Integration**: MongoDB in‑memory spin‑up, test API routes.
- **E2E**: Cypress covering main user flows (job search → apply → tracker update).
- **AI response testing**: Mock provider functions, assert fallback behavior.

## 10. CI/CD
- GitHub Actions workflow:
  1. Lint (`eslint`).
  2. Run unit & integration tests.
  3. Build Docker image.
  4. Deploy to Render (backend) & Vercel (frontend) on `main` merge.
- Environment secrets injected via GitHub Secrets → Render/Vercel env.

## 11. Security & Compliance
- API keys **never** committed; loaded from env or encrypted DB.
- Rate limiting per IP (`express-rate-limit`).
- Helmet & CORS config restricted to allowed origins.
- Input validation using `Joi` schemas.

## 12. Deployment Details
### Frontend (Vercel)
- Build command: `npm run build`.
- Output directory: `dist`.
- Environment variables prefixed with `NEXT_PUBLIC_` for client‑side usage (e.g., `NEXT_PUBLIC_API_BASE`).

### Backend (Render)
- Start command: `node server.js`.
- Secrets: `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, `JWT_SECRET`, `MONGO_URI`.
- Auto‑scaling based on request volume.

## 13. Roadmap & Incremental Implementation

| Phase | Milestone | Tasks |
|-------|-----------|-------|
| **0** | Project Bootstrap | Create repo, CI pipeline, folder scaffold |
| **1** | Backend Core | DB schemas, auth routes, JWT middleware, basic Express server |
| **2** | AI Provider Layer | Implement provider abstraction, fallback logic, env handling |
| **3** | Job/Internship Modules | Search APIs, basic frontend UI, DB seed scripts |
| **4** | Lead Generator | Business search, scoring, storage, UI |
| **5** | Resume & Cover Letter | Prompt engineering, PDF/HTML output |
| **6** | Proposal Generator | Template system, tone selection |
| **7** | Application Tracker | Kanban board UI, status transitions |
| **8** | Agent Manager | Agent CRUD, prompt editing, provider override |
| **9** | Dashboard & Global Search | Stats cards, reusable components |
| **10** | Testing & QA | Full test suite, bug‑fix sprint |
| **11** | Deployment & Ops | Vercel & Render config, monitoring |
| **12** | Polish & Launch | UI refinements, docs, sample `.env.example` |

**Next immediate steps:**
1. Scaffold backend folder structure and create initial DB models.
2. Implement `provider/index.js` with priority fallback.
3. Set up GitHub Actions CI pipeline.
4. Begin auth implementation (JWT).

## 14. Documentation & Onboarding
- `README.md` with setup instructions, env file template, and run commands.
- `docs/` folder for API spec (OpenAPI 3.0) and architecture diagram.
- Sample `.env.example` containing placeholders for all required keys.

---  

*This refined plan adds concrete folder layouts, detailed API contracts, a robust fallback mechanism for AI providers, security hardening notes, testing & CI/CD pipelines, and a phased roadmap with clear next steps. It is intended to replace the original `PLAN.md` as the single source of truth for development.* 