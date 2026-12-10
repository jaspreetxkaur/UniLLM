# UniLLM — Professor Evaluation & Viva Checklist

This master checklist maps every mandatory syllabus topic directly to the UniLLM codebase, providing:
1. Core viva concepts you must explain.
2. Code references (files, functions, routes) to show the professor.
3. Concrete practical demonstrations to perform.
4. Likely viva questions with concise, technically accurate answers.
5. Honest implementation limitations to disclose.

---

## Topic 1: React 19, Vite, Tailwind CSS v4 & Modern Frontend Integration

### 1. Concepts to Explain
- **Single Page Application (SPA) Architecture**: Built with **React 19** ([client/src/App.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/App.jsx)), bundled by **Vite** ([client/vite.config.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/vite.config.js)), and styled with **Tailwind CSS v4** ([client/src/styles/index.css](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/styles/index.css)). Express serves `client/dist/index.html` when built and preserves the legacy Vanilla JS SPA under [public/](file:///Users/jaspreetkaur0987/Desktop/UniLLM/public/index.html) when unbuilt.
- **Client-Side Routing & Guards**: Declarative routing via **React Router v7** ([client/src/routes/AppRoutes.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/routes/AppRoutes.jsx)) separating public marketing pages (`PublicLayout`), documentation (`DocsLayout`), auth flows (`AuthLayout` + `PublicOnlyRoute`), developer console (`/app/*` + `ProtectedRoute`), and organization admin console (`/admin/*` + `AdminRoute`).
- **Centralized State & Telemetry UI**: Context API providers (`AuthContext`, `WorkspaceContext`, `RealtimeContext`, `ThemeContext`, `ToastContext`), a unified HTTP client ([client/src/services/api.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/services/api.js)) using `credentials: 'include'`, Recharts visualizations ([TelemetryCharts.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/components/charts/TelemetryCharts.jsx)), and scalable vector SVG assets ([client/public/unillm-logo.svg](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/public/unillm-logo.svg)).

### 2. Code References & Route Groups
- **Entry & Router**: [client/src/main.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/main.jsx), [client/src/App.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/App.jsx), [client/src/routes/AppRoutes.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/routes/AppRoutes.jsx)
- **Layouts & Guards**: [client/src/layouts/](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/layouts/AppLayout.jsx), [ProtectedRoute.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/routes/ProtectedRoute.jsx), [AdminRoute.jsx](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/routes/AdminRoute.jsx)
- **API Service Layer**: [client/src/services/api.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/services/api.js), [gatewayService.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/services/gatewayService.js), [analyticsService.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/client/src/services/analyticsService.js)
- **Route Groups**:
  - Public: `/`, `/product`, `/models`, `/models/:id`, `/solutions`, `/pricing`, `/enterprise`, `/developers`, `/about`, `/security`, `/contact`, `/book-demo`, `/talk-to-sales`, `/get-started`, `/careers`, `/changelog`, `/status`, `/blog`, `/blog/:slug`
  - Docs: `/docs`, `/api-reference`
  - Auth: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding`
  - Developer Console (`/app/*`): `/app`, `/app/playground`, `/app/models`, `/app/models/:id`, `/app/arena`, `/app/requests`, `/app/requests/:id`, `/app/analytics`, `/app/costs`, `/app/routing`, `/app/cache`, `/app/api-keys`, `/app/usage`, `/app/billing`, `/app/notifications`, `/app/settings` (`/dashboard` redirects to `/app`)
  - Admin Console (`/admin/*`): `/admin`, `/admin/teams`, `/admin/teams/:id`, `/admin/employees`, `/admin/employees/:id`, `/admin/referrals`, `/admin/models`, `/admin/policies`, `/admin/limits`, `/admin/alerts`, `/admin/audit-logs`, `/admin/api-keys`, `/admin/analytics`, `/admin/costs`, `/admin/billing`, `/admin/security`, `/admin/settings`

### 3. Practical Demonstration
1. Build and start the server (`npm run build && npm start`), or run `npm run dev` + `npm run dev:client` (`:5174` proxy).
2. Open Chrome DevTools -> **Network** tab, navigate between `/app/playground`, `/app/requests`, and `/admin/teams`, and verify asynchronous `fetch()` calls carry the `unillm_token` HTTP-only cookie with zero full-page reloads.

### 4. Likely Viva Questions & Answers
- **Q: Why use Context API + Vite code-splitting instead of storing session tokens in `localStorage`?**
  - **A**: Authentication state restores authoritatively from `GET /api/auth/me` backed by an `httpOnly` JWT cookie (`unillm_token`). Storing JWTs in `localStorage` exposes them to XSS scripts, whereas `httpOnly` cookies remain inaccessible to browser JavaScript.
- **Q: How does Express support nested React Router URLs on browser refresh?**
  - **A**: Non-`/api` `GET` requests hit Express's SPA fallback (`server.js`), returning `client/dist/index.html` when built (or `public/index.html` fallback if unbuilt) so React Router resolves `/app/requests/:id` or `/admin/employees/:id` seamlessly.

---

## Topic 2: Express.js

### 1. Concepts to Explain
- **Application & Server Setup**: Initializing `express()`, wrapping with `http.createServer()`, and configuring port listeners.
- **Middleware Chain of Responsibility**: Each middleware function receives `(req, res, next)`. Calling `next()` passes execution to the next handler; calling `res.send()` or `res.json()` terminates the cycle.
- **Modular Routing**: Separating route definitions into domain routers (`keyRoutes`, `workspaceRoutes`, `policyRoutes`) mounted via `app.use('/api/...', router)`.
- **Centralized Error Handling**: 4-argument error middleware `(err, req, res, next)` catching uncaught errors and normalizing HTTP responses.

### 2. Code References
- **Entry & Setup**: [server.js:31-100](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server.js#L31-L100)
- **Modular Routers**: [server/routes/gatewayRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/gatewayRoutes.js), [server/routes/workspaceRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/workspaceRoutes.js), [server/routes/policyRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/policyRoutes.js), [server/routes/analyticsRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/analyticsRoutes.js)
- **Centralized Error Handler**: [server.js:838-847](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server.js#L838-L847)
- **Request Lifecycle Demo**: [server/routes/demoRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/demoRoutes.js) and [server/controllers/demoController.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/controllers/demoController.js)

### 3. Practical Demonstration
1. Open Postman or terminal curl:
   ```bash
   curl -s http://localhost:5173/api/demo/request-lifecycle | jq .
   ```
2. Walk the professor through the 7 stages returned in the JSON:
   - Stage 1: Ingress & TCP parsing.
   - Stage 2: `express.json()` and `cookieParser()`.
   - Stage 3: Rate limiter validation.
   - Stage 4: Authentication guard.
   - Stage 5: RBAC guard.
   - Stage 6: Route handler execution.
   - Stage 7: Response serialization and stream flush.

### 4. Likely Viva Questions & Answers
- **Q: How does Express know a middleware is an error handler?**
  - **A**: By its function arity (number of parameters). A standard middleware takes 3 arguments `(req, res, next)`, whereas an error handler must declare exactly 4 arguments: `(err, req, res, next)`.
- **Q: What is the purpose of `express.json({ limit: '1mb' })`?**
  - **A**: It parses incoming request payloads with `Content-Type: application/json` and populates `req.body`. The `1mb` limit prevents denial-of-service (DoS) memory exhaustion from oversized payloads.

---

## Topic 3: Node.js (Core Runtime & Modules)

### 1. Concepts to Explain
- **Event Loop & Asynchronous I/O**: Single-threaded event loop delegating non-blocking network and filesystem I/O to libuv worker threads.
- **Native HTTP & URL Modules**: Low-level stream servers (`http.createServer`) and standard URL query string parsing without third-party frameworks.
- **Module Systems (ESM vs CommonJS)**: Static ESM (`import`/`export`) with top-level await vs dynamic CommonJS (`require`/`module.exports`).
- **Debugging & Package Management**: Node V8 inspector (`node --inspect`), Nodemon process monitoring, and `package.json` dependency declarations.

### 2. Code References
- **Native HTTP & URL Demo Script**: [scripts/demo-node-core.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/scripts/demo-node-core.js)
- **CommonJS Interop Helper**: [scripts/demo-cjs-helper.cjs](file:///Users/jaspreetkaur0987/Desktop/UniLLM/scripts/demo-cjs-helper.cjs)
- **Package Manifest**: [package.json](file:///Users/jaspreetkaur0987/Desktop/UniLLM/package.json)
- **Debugging & Runtime Guide**: [docs/NODE_CORE_AND_DEBUGGING_GUIDE.md](file:///Users/jaspreetkaur0987/Desktop/UniLLM/docs/NODE_CORE_AND_DEBUGGING_GUIDE.md)

### 3. Practical Demonstration
1. **Run the Native Node.js Demo**:
   ```bash
   npm run demo:node
   ```
   Show the output demonstrating:
   - Native HTTP server listening on isolated port `5199`.
   - Query string parsing using the WHATWG `URL` class.
   - Native `http.get` making an HTTP request without external libraries.
   - CommonJS memory stats loaded dynamically via `createRequire`.
2. **Demonstrate Nodemon Auto-Reload**:
   ```bash
   npm run dev
   ```
   Save any file (e.g. `server.js`) and show the terminal restarting automatically with `[nodemon] restarting due to changes...`.

### 4. Likely Viva Questions & Answers
- **Q: What is the difference between `dependencies` and `devDependencies`?**
  - **A**: `dependencies` (like Express and Mongoose) are mandatory in production for the app to run. `devDependencies` (like Nodemon) are tooling only needed during local development and testing.
- **Q: What does the `^` (caret) symbol mean in `package.json`?**
  - **A**: It follows Semantic Versioning (SemVer) and allows npm to install minor and patch updates (e.g. `^4.21.2` allows `4.22.0`, but prevents breaking major changes like `5.0.0`).

---

## Topic 4: Multer (File Upload Handling)

### 1. Concepts to Explain
- **Multipart Form Data**: How binary files are streamed across HTTP using boundary-separated multipart streams.
- **Multer Middleware**: Intercepts `multipart/form-data`, validates files, and writes to disk.
- **Security Safeguards**:
  - Whitelist validation of extensions and MIME types.
  - Deep magic-byte inspection (blocking executable binary masquerading).
  - Randomized UUID filenames preventing path-traversal attacks (`../`).
  - File size limits (5 MB max) returning HTTP `400` / `413`.
  - Multi-tenant workspace isolation.

### 2. Code References
- **Upload Middleware**: [server/middleware/upload.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/middleware/upload.js)
- **Document Controller**: [server/controllers/documentController.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/controllers/documentController.js)
- **Document Router**: [server/routes/documentRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/documentRoutes.js)

### 3. Practical Demonstration
1. In Postman, call `POST /api/workspaces/{{workspace_id}}/documents` with form-data `file` containing a `.txt` or `.md` file. Show HTTP `201 Created`.
2. Call `GET /api/workspaces/{{workspace_id}}/documents` to show the document listed with metadata.
3. Call `GET /api/workspaces/{{workspace_id}}/documents/{{doc_id}}/download` using Postman's "Send and Download" to retrieve the file.
4. Try uploading a `.js` or `.exe` file or an oversized file (> 5 MB). Show that Multer immediately rejects it with `400 Bad Request`.

### 4. Likely Viva Questions & Answers
- **Q: Why can't we trust the `file.mimetype` sent by the browser?**
  - **A**: The client controls the `Content-Type` header and can maliciously claim an `.exe` file is `text/plain`. That is why UniLLM uses two-tier validation: checking the extension AND inspecting the initial file header bytes (magic bytes).
- **Q: Why store uploaded files on disk instead of directly in MongoDB?**
  - **A**: Storing large binaries in MongoDB bloats document size, increases RAM working set, and degrades query cache efficiency. Files are better served from disk or object storage, storing only lightweight metadata descriptors in the database.

---

## Topic 5: Authentication & Authorization (AuthN vs AuthZ)

### 1. Concepts to Explain
- **Authentication (AuthN)**: "Who are you?" Verifying user identity via password hashing (Node.js `crypto.scryptSync` with salt) and multi-factor OTP verification.
- **JSON Web Tokens (JWT)**: Stateless cryptographic tokens signed with HMAC-SHA256 containing user ID and expiration claims.
- **Session Management**: Dual support for `httpOnly` secure cookies and `Authorization: Bearer <token>` headers.
- **Authorization (AuthZ / RBAC)**: "What are you permitted to do?" Checking user roles (`owner`, `admin`, `member`) on specific routes using [server/middleware/rbac.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/middleware/rbac.js).

### 2. Code References
- **Scrypt Hashing & Password Verification**: [server.js:120-138](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server.js#L120-L138)
- **Token Generation**: [server.js:141-143](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server.js#L141-L143)
- **Auth & Gateway Guards**: [server/middleware/auth.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/middleware/auth.js), [server/middleware/apiKeyAuth.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/middleware/apiKeyAuth.js)
- **OAuth SSO**: [server/routes/oauthRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/oauthRoutes.js) (`/api/auth/oauth/google`, `/api/auth/oauth/github`)
- **RBAC Guard Middleware**: [server/middleware/rbac.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/middleware/rbac.js)

### 3. Practical Demonstration
1. **Demonstrate Authentication (401 Unauthorized)**:
   - Call `GET http://localhost:5173/api/auth/me` without any token or cookie.
   - Show response: `401 Unauthorized` (`Authentication required. No session token provided.`).
2. **Demonstrate Authorization (403 Forbidden)**:
   - Log in as a standard `member` (or show code in [server/routes/workspaceRoutes.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/routes/workspaceRoutes.js)).
   - Attempt to call `POST /api/workspaces` (requires `owner` or `admin`).
   - Show response: `403 Forbidden` (`Access denied. Requires one of the following roles: [owner, admin]`).

### 4. Likely Viva Questions & Answers
- **Q: Why use `scrypt` instead of `md5` or `sha256` for password storage?**
  - **A**: Plain SHA-256 and MD5 are fast cryptographic hashes vulnerable to GPU brute-force attacks. `scrypt` is a memory-hard key derivation function that requires significant RAM and CPU time, neutralizing hardware brute-forcing.
- **Q: What is the difference between 401 Unauthorized and 403 Forbidden?**
  - **A**: `401 Unauthorized` indicates an **Authentication** failure (the client has not provided valid credentials). `403 Forbidden` indicates an **Authorization** failure (the client is authenticated, but their role lacks permission for the resource).

---

## Topic 6: MongoDB & Mongoose ODM

### 1. Concepts to Explain
- **NoSQL Document Database**: Data stored as flexible BSON documents grouped into collections.
- **Mongoose ODM**: Object Data Modeling layer providing schemas, validation rules, default values, virtual getters, and indexes on top of MongoDB.
- **Full CRUD Operations**:
  - **C**reate: `Workspace.create(...)`
  - **R**ead: `Workspace.find(...)`, `Workspace.findOne(...)`, Aggregation pipelines (`$match`, `$group`, `$sum`)
  - **U**pdate: `Workspace.save()`, `updateOne(...)`, `findByIdAndUpdate(...)`
  - **D**elete: `Workspace.deleteOne(...)`

### 2. Code References
- **Connection Lifecycle & Graceful Shutdown**: [server/config/mongo.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/config/mongo.js)
- **Mongoose Models**: 9 schemas in [server/models/](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/models/) (e.g. [Workspace.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/models/Workspace.js), [User.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/models/User.js))
- **CRUD Service Implementation**: [server/services/workspaceService.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/services/workspaceService.js)
- **Aggregation Pipelines**: [server/services/workspaceService.js:16-33](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/services/workspaceService.js#L16-L33)

### 3. Practical Demonstration
1. Show Mongoose schema in [server/models/Workspace.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/models/Workspace.js):
   - Compound index: `{ organization_id: 1, is_default: -1, created_at: 1 }`.
   - Virtual `id` getter mapping MongoDB `_id` to `id`.
2. Demonstrate complete Workspace CRUD in Postman:
   - **Create**: `POST /api/workspaces` → creates document in MongoDB.
   - **Read**: `GET /api/workspaces` → executes Mongoose aggregation pipeline computing key and cost totals.
   - **Update**: `PUT /api/workspaces/:id` → updates workspace name and updates audit log.
   - **Delete**: `DELETE /api/workspaces/:id` → deletes document from collection.

### 4. Likely Viva Questions & Answers
- **Q: What is a Mongoose virtual property?**
  - **A**: A document property that is computed on the fly and not persisted to MongoDB storage. UniLLM uses `workspaceSchema.virtual('id').get(function() { return this._id; })` to provide clean REST API responses without modifying database keys.
- **Q: What is the difference between `find().lean()` and standard `find()` in Mongoose?**
  - **A**: Standard `find()` returns heavy Mongoose Document instances with change tracking, getters, and methods. Calling `.lean()` returns plain JavaScript objects, significantly reducing memory overhead and query execution time for read-only operations.

---

## Topic 7: AI Gateway, Routing, Semantic Caching & Telemetry

### 1. Unified Gateway & Workspace Attribution
- **Model Catalog**: `GET /api/v1/models` returns `MODEL_CATALOG` entries (`gemini-3.6-flash`, `gemini-3.7-flash`, `gemini-flash-latest`, `gpt-4o-mini`, `gpt-4o`) defined in [server/config/models.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/config/models.js).
- **Completion Pipeline**: `POST /api/v1/chat/completions` ([gatewayController.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/controllers/gatewayController.js) -> [gatewayService.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/services/gatewayService.js)) validates inputs, enforces monthly budget caps, evaluates routing policies, checks semantic cache, executes provider adapters with failover, writes an `AiRequest` document in MongoDB, and broadcasts a Socket.IO `gateway:request` event.
- **Workspace Attribution Header (`x-unillm-workspace-id`)**: In [server/middleware/apiKeyAuth.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/middleware/apiKeyAuth.js), browser sessions authenticated via `unillm_token` cookie can specify `x-unillm-workspace-id` (or `workspaceId` in body), verified strictly against `Workspace.findOne({ _id, organization_id })` so Playground and Arena traffic attributes accurately without forging another tenant's workspace.

### 2. Dynamic Routing, Failover & Semantic Caching
- **Priority Routing Engine**: [server/services/routingService.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/services/routingService.js) sorts enabled `RoutingPolicy` records by ascending `priority`, matches `condition_type` (`always`, `model`, `keyword`, `request_type`), and applies `route_model` or `fallback_chain` (`action_config.target_model` + `action_config.fallback_models`). Rules are managed via `/api/policies` (`Admin` / `Owner` for writes).
- **Semantic LRU Cache**: [server/services/cacheService.js](file:///Users/jaspreetkaur0987/Desktop/UniLLM/server/services/cacheService.js) hashes normalized `(model, temperature, messages)` signatures via SHA-256 and tracks per-organization hits, misses, hit rate, tokens saved, and USD saved (`GET /api/cache/metrics`, `POST /api/cache/clear`). Pass `"bypassCache": true` to force upstream inference.

### 3. Analytics Filtering & Trace Lookup
- `GET /api/analytics/overview?range=24h&workspaceId=<id>` filters overview metrics cleanly per workspace.
- `GET /api/analytics/requests?limit=50&workspaceId=<id>` returns workspace-scoped or org-wide logs.
- `GET /api/analytics/requests/:id` returns an individual organization-scoped `AiRequest` trace (including `workspaceId`, `workspaceName`, routing `metadata`, token breakdown, latency, cost, and cache status).

---

## 8. Honest Implementation Disclosures & Limitations

During evaluation, explaining design decisions and acknowledging trade-offs demonstrates engineering maturity:

1. **Local Disk Storage for Uploads**: Document binaries and metadata reside locally under `uploads/documents/`. Stateless containers without persistent volumes would need object storage (e.g., S3).
2. **Instance-Local WebSockets**: Socket.IO real-time rooms run in-process; multi-node horizontal scaling would require a Redis adapter.
3. **Frontend Architecture & Legacy Fallback**: The active UI is a built **React 19 + Vite + Tailwind CSS v4** SPA (`client/`), while legacy Vanilla JS files in `public/` remain intact as an unbuilt fallback if `client/dist/index.html` is removed.
4. **Sandbox / Preview Behaviors**: Prepaid credit checkout (`BillingPage.jsx`), external alert sinks (`AdminAlertsPage.jsx`, `NotificationsPage.jsx`), SAML/SIEM preview toggles (`AdminSecurityPage.jsx`), and public contact/demo forms (`ContactFormsPages.jsx`) operate as frontend preview UI controls. OTP codes print to the Node terminal in non-production mode rather than sending SMTP emails, providers return synthetic completions if upstream `GEMINI_API_KEY`/`OPENAI_API_KEY` credentials are absent, and `PlaygroundPage.jsx` uses client-side smooth text reveal on JSON gateway responses rather than chunked SSE streams.
