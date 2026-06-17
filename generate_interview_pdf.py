"""Generate Axiom MERN Stack Interview Q&A PDF."""

from fpdf import FPDF
from datetime import date


class InterviewPDF(FPDF):
    def content_width(self):
        return self.w - self.l_margin - self.r_margin

    def header(self):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(100, 100, 100)
        self.cell(0, 8, "Axiom API Gateway - MERN Stack Interview Guide", align="C", new_x="LMARGIN", new_y="NEXT")
        self.ln(2)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(120, 120, 120)
        self.cell(0, 10, f"Page {self.page_no()}", align="C")

    def section_title(self, title):
        self.ln(4)
        self.set_font("Helvetica", "B", 14)
        self.set_text_color(20, 60, 120)
        self.multi_cell(self.content_width(), 8, title)
        self.ln(1)
        self.set_draw_color(20, 60, 120)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(4)

    def question(self, text):
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(0, 0, 0)
        self.multi_cell(self.content_width(), 6, f"Q: {text}")
        self.ln(1)

    def answer(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(40, 40, 40)
        self.multi_cell(self.content_width(), 5, f"A: {text}")
        self.ln(3)

    def bullet_block(self, title, items):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(0, 0, 0)
        self.multi_cell(self.content_width(), 5, title)
        self.set_font("Helvetica", "", 10)
        self.set_text_color(40, 40, 40)
        for item in items:
            self.multi_cell(self.content_width(), 5, f"  - {item}")
        self.ln(2)


def build_pdf(output_path):
    pdf = InterviewPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    # Cover
    pdf.set_font("Helvetica", "B", 22)
    pdf.set_text_color(20, 60, 120)
    pdf.ln(20)
    pdf.cell(0, 10, "AXIOM", new_x="LMARGIN", new_y="NEXT", align="C")
    pdf.set_font("Helvetica", "B", 16)
    pdf.cell(0, 8, "Custom API Gateway Platform", new_x="LMARGIN", new_y="NEXT", align="C")
    pdf.ln(6)
    pdf.set_font("Helvetica", "", 12)
    pdf.set_text_color(60, 60, 60)
    pdf.cell(0, 7, "MERN Stack Interview Questions & Answers", new_x="LMARGIN", new_y="NEXT", align="C")
    pdf.ln(4)
    pdf.set_font("Helvetica", "I", 10)
    pdf.cell(
        0,
        6,
        f"Prepared for MERN Stack Developer Role | {date.today().strftime('%B %d, %Y')}",
        new_x="LMARGIN",
        new_y="NEXT",
        align="C",
    )
    pdf.ln(10)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(40, 40, 40)
    pdf.multi_cell(0, 5, "Use this guide to explain what you built, why you built it that way, and how each MERN layer works together. Every answer maps to real code in the Axiom project.")

    # Section 1
    pdf.add_page()
    pdf.section_title("1. Project Overview & Elevator Pitch")

    pdf.question("Tell me about your project in 60 seconds.")
    pdf.answer(
        "Axiom is a custom API management platform and gateway I built with the MERN stack. "
        "Developers register on a React dashboard, create API keys, register upstream backend services, "
        "and define routes. External clients never hit the real backend URL directly. They call "
        "/proxy/{apiKey}/{path} and the Express gateway validates the key, matches the route, "
        "enforces rate limits, checks service health, forwards the request with Axios, and logs "
        "everything to MongoDB. The dashboard shows metrics, logs, and service health in real time."
    )

    pdf.question("What problem does Axiom solve?")
    pdf.answer(
        "It hides backend URLs, centralizes API key auth, adds rate limiting and health checks, "
        "and gives teams one place to manage and monitor APIs without building a gateway from scratch."
    )

    pdf.question("Why MERN for this project?")
    pdf.answer(
        "MongoDB fits flexible schemas for logs, metrics, routes, and API keys. Express is ideal for "
        "a proxy gateway with middleware pipelines. React gives a fast dashboard with React Query for "
        "server state. Node.js handles async I/O well for proxying and background health checks."
    )

    pdf.bullet_block("Tech stack I used:", [
        "MongoDB + Mongoose (database & ODM)",
        "Express 4 + Node.js (REST API + proxy gateway)",
        "React 19 + Vite (SPA dashboard)",
        "JWT + bcrypt (authentication)",
        "TanStack React Query, Axios, Tailwind CSS",
        "Helmet, CORS, Joi validation, node-cache",
    ])

    # Section 2
    pdf.add_page()
    pdf.section_title("2. Architecture & System Design")

    pdf.question("Explain the high-level architecture.")
    pdf.answer(
        "Two main parts: (1) React frontend at GATEWAY/frontend for auth and management UI, "
        "(2) Express monolith at GATEWAY/backend/monolith on port 5000. The monolith handles "
        "CRUD for keys, services, routes, plus the public proxy at /proxy/:apiKey/*. MongoDB stores "
        "all persistent data. Background jobs flush metrics every 5 seconds and run health checks every 10 seconds."
    )

    pdf.question("Why a monolith instead of microservices?")
    pdf.answer(
        "I chose a monolith for faster development, simpler deployment on Render, and lower latency "
        "for the proxy path since validation, routing, and forwarding happen in one process. "
        "The frontend README mentions microservices as a future direction, but the implemented "
        "system is a single Express server, which I can scale horizontally later with a load balancer "
        "and shared MongoDB."
    )

    pdf.question("Walk me through a request from client to backend.")
    pdf.answer(
        "Client sends GET /proxy/{key}/users. proxyHandler extracts the key and path. "
        "Step 1: validateApiKey (cached MongoDB lookup). Step 2: lookupRoute by apiKey + path + method. "
        "Step 3: checkRateLimit in-memory sliding window. Step 4: getService and verify status is UP. "
        "Step 5: Axios forwards to service.baseUrl + destinationPath. Step 6: log to MongoDB, "
        "buffer metrics, update API key stats, return upstream response to client."
    )

    pdf.question("How do you ensure multi-tenant isolation?")
    pdf.answer(
        "JWT middleware sets req.user.id from the token. All CRUD controllers filter by userId "
        "when creating or fetching services and routes. API keys are tied to userId. "
        "Users only see their own keys, services, routes, and scoped logs/metrics."
    )

    # Section 3 MongoDB
    pdf.add_page()
    pdf.section_title("3. MongoDB & Data Modeling")

    pdf.question("What collections/models do you have?")
    pdf.answer(
        "User, ApiKey, Service, Route, Log, ApiMetric, Metric, RateLimit, Setting. "
        "The core flow uses User -> ApiKey -> Service -> Route for setup, and Log + ApiMetric for runtime data."
    )

    pdf.question("Explain your ApiKey schema design.")
    pdf.answer(
        "ApiKey stores userId, a 64-char hex key (crypto.randomBytes(32)), name, metadata "
        "(apiName, baseUrl, description, version), runtime stats (totalRequests, blockedRequests, "
        "averageLatency), and isActive for soft delete. When a key is created, I also initialize "
        "an ApiMetric document for dashboard charts."
    )

    pdf.question("How are routes linked to services?")
    pdf.answer(
        "Route has apiKey (string), path, method (enum), serviceId (ObjectId ref Service), "
        "optional destinationPath for URL rewriting, rateLimit (default 100/min), userId, and isActive. "
        "Gateway does exact match on path + method, not regex patterns."
    )

    pdf.question("How are logs stored in MongoDB?")
    pdf.answer(
        "Log model has timestamp, method, endpoint, statusCode, latency, apiKey, userId, error, "
        "and optional requestBody/responseBody fields. The proxy calls Log.create() directly via "
        "internalServices.createLog() - fire-and-forget, non-blocking. Indexes on timestamp, "
        "apiKey+timestamp, statusCode, and userId+timestamp for fast queries."
    )

    pdf.question("Why do you have both Metric and ApiMetric models?")
    pdf.answer(
        "ApiMetric is what the proxy pipeline actually updates every 5 seconds via metricsBuffer. "
        "It holds per-key totals, 24h timeseries, per-route counts, and serviceHealth. "
        "Metric is used by the global dashboard controller. This is a known inconsistency - "
        "I would consolidate to ApiMetric only in a refactor. Shows I understand technical debt."
    )

    pdf.question("Soft delete vs hard delete - what did you use?")
    pdf.answer(
        "API keys and routes use soft delete (isActive: false) so history stays intact and "
        "revoked keys fail validation. Services use hard delete (findOneAndDelete). "
        "I made this tradeoff consciously: keys/routes affect security; services are re-creatable."
    )

    # Section 4 Express
    pdf.add_page()
    pdf.section_title("4. Express, Node.js & Backend Logic")

    pdf.question("How is the Express app structured?")
    pdf.answer(
        "Classic MVC-style: server.js mounts routes, routes call controllers, controllers use "
        "Mongoose models and services. Middleware handles JWT auth, Joi validation, and the proxy pipeline. "
        "Shared utils include logger, errorHandler (ApiError class), constants, and node-cache wrappers."
    )

    pdf.question("Explain your middleware pipeline.")
    pdf.answer(
        "Order matters: Helmet for security headers, CORS with allowlist, JSON body parser, "
        "then route mounts. Protected routes use authenticate middleware that verifies JWT Bearer token "
        "and sets req.user. Global errorHandler returns consistent JSON errors. "
        "Proxy is mounted at /proxy without JWT since external API clients use API keys."
    )

    pdf.question("How does rate limiting work?")
    pdf.answer(
        "In-memory sliding window in internalServices.js. Key format: rate_limit:{apiKey}:{routeId}. "
        "Store array of timestamps, filter entries older than 60 seconds, deny if count >= limit. "
        "Default 100 req/min per route from Route.rateLimit. Cleanup runs every 60s. "
        "Tradeoff: fast and simple, but resets on restart and does not work across multiple server instances. "
        "ioredis is in package.json but unused - I would move to Redis for production scale."
    )

    pdf.question("How does caching work?")
    pdf.answer(
        "Three node-cache instances: apiKeyCache (10s TTL), routeCache (5s), serviceCache (5s). "
        "Reduces MongoDB reads on hot proxy paths. Health checker invalidates service cache when status changes."
    )

    pdf.question("Explain the health checker service.")
    pdf.answer(
        "Runs every 10 seconds after DB connect. Fetches all Service documents, GETs baseUrl+healthPath "
        "with 5s timeout. Status 200-399 = UP, else DOWN. Updates Service.status and latency in MongoDB, "
        "syncs to ApiMetric.serviceHealth array, invalidates cache. Proxy blocks requests if status != UP (503)."
    )

    pdf.question("How do metrics get aggregated?")
    pdf.answer(
        "MetricsBuffer class accumulates per-apiKey counts in memory during proxy requests. "
        "Every 5 seconds server.js flushes buffer and calls sendMetrics() which upserts ApiMetric: "
        "increments totals, status breakdown (2xx/4xx/5xx), per-route counts, and hourly timeseries buckets (max 24)."
    )

    # Section 5 React
    pdf.add_page()
    pdf.section_title("5. React Frontend")

    pdf.question("How is the React app organized?")
    pdf.answer(
        "Vite + React 19 SPA. main.jsx wraps App with BrowserRouter, QueryClientProvider, "
        "AuthProvider, ApiProvider, ThemeProvider. App.jsx defines public routes (landing, login, register) "
        "and protected dashboard routes under DashboardLayout with Sidebar and Topbar."
    )

    pdf.question("How do you manage authentication on the frontend?")
    pdf.answer(
        "AuthContext stores user and isAuthenticated. Login POSTs to /auth/login, saves JWT and user "
        "in localStorage, navigates to /dashboard. Axios interceptor attaches Bearer token to every request. "
        "ProtectedRoute checks localStorage.auth_token. Logout clears React Query cache and localStorage."
    )

    pdf.question("How do you manage server state?")
    pdf.answer(
        "TanStack React Query. Custom hooks per domain: useApiKeys, useServices, useRoutes, useApiData. "
        "Queries cache with staleTime ~30s. Mutations invalidate related query keys on success. "
        "Example: createApiKey invalidates ['apiKeys', userId]."
    )

    pdf.question("What is ApiContext and why did you need it?")
    pdf.answer(
        "Dashboard pages are scoped to one API key at a time. ApiContext stores selectedApi in state "
        "and localStorage. ApiSelector component lets user pick a key. Overview, Logs, and Rate Limits "
        "read selectedApi.key to fetch /api/:apiKey/stats, logs, etc."
    )

    pdf.question("Walk me through the Logs page.")
    pdf.answer(
        "Logs.jsx uses useApiLogs(selectedApi.key) with pagination and status filter. "
        "Displays table: Method (color badge), URL (from endpoint field), Status, Latency, Date. "
        "Filters: 200, 400, 401, 404, 500. 50 logs per page. Data from GET /api/:apiKey/logs."
    )

    # Section 6 Auth & Security
    pdf.add_page()
    pdf.section_title("6. Authentication & Security")

    pdf.question("How does user authentication work end-to-end?")
    pdf.answer(
        "Register: check duplicate email, User.create with bcrypt pre-save hook (salt 10), "
        "sign JWT with userId, return token. Login: find user, comparePassword via bcrypt, issue JWT (24h). "
        "Protected routes: jwt.verify with JWT_SECRET, attach req.user.id. Password never returned in API responses."
    )

    pdf.question("How are API keys generated and secured?")
    pdf.answer(
        "crypto.randomBytes(32).toString('hex') = 64 char unpredictable key. Stored in MongoDB, "
        "validated on every proxy request. Soft revoke via isActive false. Rotate replaces key string "
        "with ownership check (userId match). Frontend masks keys in UI, full key copy on demand."
    )

    pdf.question("What security measures did you implement?")
    pdf.answer(
        "Helmet headers, CORS allowlist (localhost + production domains), JWT expiry, bcrypt passwords, "
        "userId isolation on CRUD, API key never exposes backend URL, proxy strips host header, "
        "Joi validation on create/update payloads, 10mb body limit."
    )

    pdf.question("Why does the proxy not require JWT?")
    pdf.answer(
        "External API consumers use API keys in the URL path, not user sessions. "
        "The key IS the credential for gateway access. Dashboard management still requires JWT."
    )

    # Section 7 Deep dives
    pdf.add_page()
    pdf.section_title("7. Deep Dive Questions (Show Expertise)")

    pdf.question("What happens when a service is first created?")
    pdf.answer(
        "Created with status UNKNOWN. Health checker runs within 10 seconds. Until status becomes UP, "
        "proxy returns 503 Service Unavailable. This prevents forwarding to dead backends."
    )

    pdf.question("What gets logged and what does not?")
    pdf.answer(
        "Logged: 404 route miss, 429 rate limit, 502 service missing, 503 service down, successful proxy, 500 errors. "
        "NOT logged: invalid API key (401). Stored fields: method, endpoint, statusCode, latency, apiKey, error. "
        "NOT stored by proxy: request body, response body, client IP, full upstream URL."
    )

    pdf.question("What is destinationPath on a route?")
    pdf.answer(
        "Optional URL rewrite. If client hits /proxy/key/users but destinationPath is /api/v1/users, "
        "gateway forwards to service.baseUrl + /api/v1/users instead of /users. "
        "Useful when gateway path differs from backend path."
    )

    pdf.question("How would you scale this for production?")
    pdf.answer(
        "Move rate limiting to Redis for multi-instance consistency. Add Redis cache instead of node-cache. "
        "Consolidate Metric into ApiMetric. Add log TTL/index for retention. Use PM2 or Kubernetes replicas "
        "behind load balancer. Add wildcard route matching. Store requestId for distributed tracing."
    )

    pdf.question("What challenges did you face?")
    pdf.answer(
        "CORS between Render frontend and backend - fixed with explicit allowlist. "
        "User isolation bug - added userId to Route model. Cold start on free tier (~7-8s first login). "
        "Two metric systems causing dashboard inconsistency. Env var naming (VITE_API_BASE vs VITE_API_BASE_URL). "
        "Exact path matching limits flexibility - documented as known limitation."
    )

    pdf.question("If you had one week to improve it, what would you do?")
    pdf.answer(
        "1) Unify metrics on ApiMetric. 2) Redis rate limiting. 3) Show error field in Logs UI. "
        "4) Log 401 invalid key attempts. 5) Route pattern matching with params. 6) Automated tests with Jest/Supertest."
    )

    # Section 8 Behavioral
    pdf.add_page()
    pdf.section_title("8. Behavioral & Ownership Questions")

    pdf.question("Which feature did you build end-to-end?")
    pdf.answer(
        "The proxy gateway pipeline: proxyHandler middleware, internalServices (validate, route lookup, "
        "rate limit, logging), metricsBuffer flush job, and health checker integration. "
        "I can walk through every step from URL parsing to Axios forward to MongoDB write."
    )

    pdf.question("How did you test the system?")
    pdf.answer(
        "verify_system.js and verify_full_system.js scripts: register, create key, service, route, "
        "send proxy traffic, verify response. Manual testing via dashboard and Postman. "
        "Health checker verified by stopping backend and seeing 503 in logs."
    )

    pdf.question("How did you deploy it?")
    pdf.answer(
        "Backend on Render (gateway-api.hitesh06.online), frontend on Render/custom domain "
        "(gateway.hitesh06.online). MongoDB Atlas for database. static.json for SPA routing. "
        "Environment variables: MONGO_URI, JWT_SECRET, PORT, VITE_API_BASE, PUBLIC_URL, FRONTEND_URL."
    )

    # Section 9 Quick reference
    pdf.section_title("9. Quick Reference Cheat Sheet")

    pdf.bullet_block("Key endpoints:", [
        "POST /auth/register, POST /auth/login",
        "POST /apikeys, GET /apikeys/:userId",
        "POST /services, GET /services",
        "POST /routes, GET /routes",
        "GET /api/:apiKey/stats, GET /api/:apiKey/logs",
        "ALL /proxy/:apiKey/* (public gateway)",
        "GET /health, GET /dashboard/stats",
    ])

    pdf.bullet_block("Key numbers to remember:", [
        "JWT expiry: 24 hours",
        "API key length: 64 hex chars (32 random bytes)",
        "Default rate limit: 100 requests/minute per route",
        "Metrics flush: every 5 seconds",
        "Health check interval: every 10 seconds",
        "Cache TTL: routes 5s, services 5s, API keys 10s",
        "Logs pagination: 50 per page",
    ])

    pdf.bullet_block("Files to mention if asked 'show me the code':", [
        "server.js - app bootstrap and route mounting",
        "middleware/proxyHandler.js - gateway core",
        "services/internalServices.js - validate, rate limit, cache, logs",
        "services/healthChecker.js - background health polling",
        "models/Log.js, models/ApiKey.js, models/Route.js",
        "context/AuthContext.jsx, hooks/useApiKeys.js",
        "pages/dashboard/Overview.jsx, Logs.jsx",
    ])

    pdf.ln(4)
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(20, 60, 120)
    pdf.multi_cell(pdf.content_width(), 6, "Closing line for interviews:")
    pdf.set_font("Helvetica", "I", 10)
    pdf.set_text_color(40, 40, 40)
    pdf.multi_cell(
        pdf.content_width(), 5,
        "\"Axiom taught me full-stack MERN design: modeling data in MongoDB, building secure REST APIs "
        "in Express, proxying at scale with middleware pipelines, and delivering a React dashboard "
        "with real-time monitoring. I own the architecture decisions and can extend it for production.\""
    )

    pdf.output(output_path)
    print(f"PDF created: {output_path}")


if __name__ == "__main__":
    build_pdf(r"c:\Users\LOQ\OneDrive\Desktop\axiom\Axiom_MERN_Interview_Guide.pdf")
