# UniLLM — Unified AI Gateway & Management Platform

[![Node.js Version](https://img.shields.io/badge/Node.js-%3E%3D20.0.0-339933?logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Framework-Express.js%204.21-000000?logo=express)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/Database-MongoDB%20via%20Mongoose-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Realtime-Socket.IO-010101?logo=socket.io)](https://socket.io/)

UniLLM is an enterprise-oriented AI gateway and multi-tenant governance platform providing an OpenAI-compatible ingress endpoint (`/api/v1/chat/completions`) to route, cache, monitor, and safeguard completions across supported upstream LLM providers (Google Gemini and OpenAI) with a React 19 + Vite + Tailwind CSS v4 control plane and an Express + MongoDB + Socket.IO backend.

---

## System Architecture

```text
                      +----------------------------------------------+
                      |    React 19 Control Plane & External SDKs    |
                      | (React Router v7, Context API, Recharts UI)  |
                      +----------------------+-----------------------+
                                             | HTTP-only JWT Cookie (unillm_token)
                                             | OR Bearer API Key + x-unillm-workspace-id
                                             v
                      +----------------------------------------------+
                      |          UniLLM Express Gateway (:5173)      |
                      |  - Dual Auth (API Key / Session JWT) & RBAC  |
                      |  - Rate Limiting & Monthly Spend Guardrails  |
                      |  - Priority Routing & Provider Failover Chain|
                      |  - SHA-256 Semantic LRU Cache                |
                      +------+-------------------------------+-------+
                             |                               |
                             v                               v
                   +-------------------+           +-------------------+
                   |  Gemini Provider  |           |  OpenAI Provider  |
                   | (Flash models)    |           | (GPT-4o / Mini)   |
                   +---------+---------+           +---------+---------+
                             |                               |
                             +---------------+---------------+
                                             v
                      +----------------------------------------------+
                      |          Persistence & Observability         |
                      |  - MongoDB + Mongoose ODM (9 Core Models)    |
                      |  - Socket.IO Workspace/Org Event Streams     |
                      |  - Trace Inspection & Multer Workspace Files |
                      +----------------------------------------------+
```

When `client/dist/index.html` is present (generated via `npm run build`), Express serves the built React SPA and routes all non-`/api` browser URLs to `client/dist/index.html`. If `client/dist/index.html` is absent, Express preserves the legacy Vanilla JS SPA under `public/` as an unbuilt fallback.

---

## Technology Stack

### Frontend (`client/`)
- **React 19** (`^19.1.0`) & **React DOM 19**
- **Vite** (`@vitejs/plugin-react` `^4.5.0`)
- **Tailwind CSS v4** (`^4.1.7` via `@tailwindcss/vite`)
- **React Router DOM** (`^7.6.0`) with protected and admin route guards
- **Context API**: `AuthContext`, `WorkspaceContext`, `RealtimeContext`, `ThemeContext`, `ToastContext`
- **Charts & Icons**: **Recharts** (`^2.15.3`) and **Lucide React** (`^0.511.0`)
- **Real-Time Client**: **Socket.IO Client** (`^4.8.1`)
- **Testing**: **Vitest** (`^3.1.4`), **@testing-library/react**, **@testing-library/jest-dom**, **jsdom**

### Backend (`server.js` & `server/`)
- **Node.js** (`>=20.0.0`, ES Modules via `"type": "module"`)
- **Express.js** (`^4.21.2`) with Helmet-style headers, rate limiting (`express-rate-limit`), and cookie parsing
- **MongoDB & Mongoose** (`^9.11.3`) across 9 schemas (`User`, `Organization`, `OrganizationMember`, `Workspace`, `ApiKey`, `AiRequest`, `OrganizationBudget`, `AuditLog`, `RoutingPolicy`)
- **Real-Time**: **Socket.IO** (`^4.8.4`) authenticated via the `unillm_token` HTTP-only cookie
- **Security & Uploads**: `crypto.scryptSync` salted password hashing, salted `scrypt` OTP hashing (`otpService.js`) with constant-time `timingSafeEqual` comparison, strict `otp_purpose` isolation, transactional email delivery via Resend/SendGrid (`emailService.js`), HMAC-SHA256 JWTs, SHA-256 hashed API keys, Google/GitHub OAuth SSO, and **Multer** (`^2.5.0`) workspace document uploads

---

## Repository Structure

```text
UniLLM/
├── server.js                      # Main Express entry point, auth APIs, SPA fallback
├── package.json                   # Backend dependencies and workspace lifecycle scripts
├── .env.example                   # Environment variable template
├── client/                        # React 19 + Vite + Tailwind CSS v4 frontend
│   ├── index.html
│   ├── package.json               # Frontend dependencies, Vite build, and Vitest scripts
│   ├── vite.config.js             # Vite dev server (:5174) proxying /api & /socket.io -> :5173
│   ├── public/                    # Static SVG brand assets
│   └── src/
│       ├── context/               # Auth, Workspace, Realtime, Theme, Toast providers
│       ├── services/              # Centralized fetch API wrapper & domain services
│       ├── layouts/               # PublicLayout, DocsLayout, AuthLayout, AppLayout, AdminLayout
│       ├── routes/                # AppRoutes, ProtectedRoute, AdminRoute, PublicOnlyRoute
│       ├── components/            # Common UI (Modal, ConfirmDialog, DataTable), Charts, Navigation
│       ├── pages/                 # Public, Docs, Auth, Developer Console (/app), Admin (/admin)
│       └── test/                  # Vitest + Testing Library unit/component tests
├── server/
│   ├── config/                    # MongoDB connector (mongo.js) & model pricing catalog (models.js)
│   ├── controllers/               # Gateway, keys, workspaces, analytics, policies, team, documents
│   ├── middleware/                # JWT auth, API key + workspace resolution, RBAC, Multer upload, limiter
│   ├── models/                    # 9 Mongoose schemas
│   ├── providers/                 # Gemini & OpenAI adapters + provider factory
│   ├── realtime/                  # Socket.IO server setup & room emitters
│   ├── routes/                    # Modular Express routers (/api/v1, /api/keys, /api/workspaces, etc.)
│   ├── services/                  # Gateway orchestration, routing, LRU cache, OTP crypto, email, audit
│   └── utils/                     # Input schema validators & error normalizer
├── public/                        # Legacy Vanilla JS SPA (retained as fallback when unbuilt)
├── scripts/                       # Migrations (migrate-otp-security.js), Node core demo & test suites
└── docs/                          # Evaluation checklist, Postman/API guide & Node internals guide
```

---

## Installation & Setup

### Prerequisites
- **Node.js**: `>= 20.0.0`
- **MongoDB**: Local MongoDB (`mongodb://127.0.0.1:27017/unillm`) or MongoDB Atlas URI
- **Transactional Email Credentials (Required for live signup/reset OTP emails)**: Configure `EMAIL_PROVIDER` (`resend` or `sendgrid`), `RESEND_API_KEY` (or `SENDGRID_API_KEY`), and `EMAIL_FROM` in `.env` (see `.env.example`). Missing credentials or provider rejections fail closed (`503` / `502`).
- **Upstream Keys (Optional)**: `GEMINI_API_KEY` and/or `OPENAI_API_KEY` (when absent, backend providers fall back gracefully to synthetic responses for offline testing)

### 1. Clone & Install Dependencies.

```bash
git clone https://github.com/jaspreetxkaur/UniLLM.git
cd UniLLM
npm install
npm --prefix client install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Update `.env` with your local or deployment configuration:

```env
PORT=5173
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/unillm
JWT_SECRET=your_jwt_secret_key_minimum_32_characters
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_your_resend_api_key
EMAIL_FROM=UniLLM Security <noreply@your-verified-domain.com>
GEMINI_API_KEY=your_gemini_key_here
OPENAI_API_KEY=your_openai_key_here
```

### 2b. Legacy OTP Data Migration (Idempotent)

If upgrading an existing MongoDB `users` collection that previously stored plaintext `otp` fields, run the idempotent migration before serving traffic:

```bash
node scripts/migrate-otp-security.js
```

- **Requirements**: Node.js `>= 20.0.0` and reachable `MONGODB_URI` configured in `.env`.
- **Behavior**: Invalidates any outstanding legacy plaintext `otp` values, removes the legacy `otp` field across all `users` documents, and preserves all unrelated user data.

---

## Development & Production Commands

All commands below map directly to [`package.json`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/package.json) and [`client/package.json`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/package.json).

### Development Mode (Hot Reload)
Run the Express backend (`:5173`) and Vite React dev server (`:5174`, proxying `/api` and `/socket.io` to `:5173`) in separate terminals:

```bash
# Terminal 1 — Express API + MongoDB + Socket.IO (:5173)
npm run dev

# Terminal 2 — React + Vite HMR dev server (:5174)
npm run dev:client
```

Open [http://localhost:5174](http://localhost:5174) for live frontend development.

### Production Build & Execution (Single Port `:5173`)

Build the React bundle into `client/dist/` and start Express:

```bash
npm run build
npm start
```

Open [http://localhost:5173](http://localhost:5173). Optionally preview the built Vite static bundle in isolation on Vite's preview server via:

```bash
npm run preview
```

### Deploying on Render

The repository includes a [`render.yaml`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/render.yaml) Blueprint for single-service full-stack deployment on Render:

- **Build Command**: `npm ci --omit=dev && npm run build:render` (installs backend production packages, builds React/Vite `client/dist/` with client dev tools, and lets Express serve the compiled SPA).
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Required Render Environment Variables**:
  - `NODE_ENV=production`
  - `MONGODB_URI` (MongoDB Atlas connection string with your Render egress IP allowlisted)
  - `JWT_SECRET` (auto-generated via `render.yaml`, or 32+ hex chars)
  - `EMAIL_PROVIDER=resend` (or `sendgrid`), `RESEND_API_KEY` (or `SENDGRID_API_KEY`), `EMAIL_FROM` (verified domain sender for OTP verification & password-reset emails)
  - Optional: `GEMINI_API_KEY`, `OPENAI_API_KEY`, Google/GitHub OAuth credentials (callbacks resolve automatically via Render's `RENDER_EXTERNAL_URL` or explicit `APP_URL`)

---

## Testing & Verification

1. **Frontend Unit & Component Tests (Vitest + React Testing Library + JSDOM)**:
   ```bash
   npm run test:client
   ```
2. **Backend & OTP Security Integration Suites** *(requires MongoDB; auth, black-box, and OTP/email tests run ephemeral loopback servers with mocked email capture)*:
   ```bash
   npm test
   ```
   Executes `test_workspace_keys.mjs`, `scripts/test-phase12-routing.js`, `scripts/test-phase15-blackbox.js`, `scripts/test-phase16b-frontend-integration.js`, and `scripts/test-otp-email-security.js`.
3. **Additional Auth Verification Helpers** *(MongoDB + mocked email transport)*:
   ```bash
   node scripts/test-auth-e2e-mongo.js
   node scripts/test-live-auth-endpoints.js
   ```
4. **Node.js Core HTTP/URL & CommonJS Interop Demonstration**:
   ```bash
   npm run demo:node
   ```
5. **Backend ESM Syntax Check**:
   ```bash
   for f in server.js server/**/*.js; do node --check "$f"; done
   ```

---

## Honest Scope & Preview Modules

- **Live Backend-Persisted Features**: Signup/OTP verification, JWT HTTP-only cookie login & session restoration (`/api/auth/me`), Google/GitHub OAuth SSO, Workspaces CRUD, Knowledge Base Multer uploads/downloads, API Keys creation & revocation, Gateway completions (`/api/v1/chat/completions`) & model catalog (`/api/v1/models`), Priority routing & fallback chains (`/api/policies`), Semantic cache (`/api/cache/*`), Organization/Member spend caps (`/api/organization/budget`, `/api/team/*`), Telemetry analytics & individual request trace lookup (`/api/analytics/overview`, `/api/analytics/requests/:id`), Referrals, and Audit Logs.
- **UI Sandbox / Preview Components**: Prepaid billing top-ups ([`BillingPage.jsx`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/pages/billing/BillingPage.jsx)), external Slack/PagerDuty alert sinks ([`AdminAlertsPage.jsx`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/pages/admin/AdminAlertsPage.jsx), [`NotificationsPage.jsx`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/pages/notifications/NotificationsPage.jsx)), SAML/SIEM switches ([`AdminSecurityPage.jsx`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/pages/admin/AdminSecurityPage.jsx)), and marketing lead forms ([`ContactFormsPages.jsx`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/pages/public/ContactFormsPages.jsx)) are client-side previews. Signup, resend, and password-reset OTPs are stored strictly as salted `scrypt` hashes (`otp_hash`) and dispatched via `emailService.js` (`Resend` / `SendGrid`) without logging codes or returning OTPs in API responses; `POST /api/v1/chat/completions` returns JSON payloads rather than chunked SSE streams; the Playground uses smooth client-side reveal for display.

---

## Faculty Evaluation References

- **[`docs/Viva_checklist`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/docs/Viva_checklist)**: Syllabus mapping, React architecture, Auth/RBAC, routing/failover, semantic caching, Multer, MongoDB/Mongoose, and viva Q&A.
- **[`docs/api_spec`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/docs/api_spec)**: Verified HTTP API contracts, workspace attribution headers, analytics filters, trace endpoints, and SQL vs. NoSQL reference.
- **[`docs/package_guide`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/docs/package_guide)**: Node.js core runtime, ESM/CJS interop, debugging, and root + client package management.
- **[`docs/troubleshooting.md`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/docs/troubleshooting.md)** & **[`docs/team responsibility`](file:///Users/jaspreetkaur0987/Desktop/UniLLM/docs/team%20responsibility)**: Gateway error diagnostics and team notes.
