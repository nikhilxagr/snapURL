<div align="center">

![snapURL Header](https://capsule-render.vercel.app/api?type=waving&color=0:0f2422,50:0f766e,100:f5b82e&height=210&section=header&text=snapURL&fontSize=68&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Fast%20MERN%20URL%20Shortener%20%E2%80%A2%20Redis%20Queue%20%E2%80%A2%20Clerk%20Auth&descAlignY=60&descSize=18)

[![Live App](https://img.shields.io/badge/Live_App-snapurl.vercel.app-0f766e?style=for-the-badge&logo=vercel&logoColor=white)](https://snapurl-url-shortner.vercel.app)
[![API Health](https://img.shields.io/badge/API_Server-Render-133c37?style=for-the-badge&logo=render&logoColor=white)](https://snapurl-url-shortner.onrender.com/api/health)
[![GitHub](https://img.shields.io/badge/Author-@nikhilxagr-f5b82e?style=for-the-badge&logo=github&logoColor=111827)](https://github.com/nikhilxagr)

<br/>

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Query](https://img.shields.io/badge/React_Query_5-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk_Auth-6C47FF?style=flat-square&logo=clerk&logoColor=white)
![Express](https://img.shields.io/badge/Express_4-000000?style=flat-square&logo=express&logoColor=white)
![Redis](https://img.shields.io/badge/Redis_Queue-DC382D?style=flat-square&logo=redis&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)

</div>

---

## Tech Stack & Architecture

```mermaid
flowchart LR
  U["User Browser"] --> FE["React 19 + Vite + Tailwind v4 (Vercel)"]
  U <-->|"Sign in / JWT"| CK["Clerk Auth (@clerk/react)"]
  FE -->|"TanStack React Query (60s Cache)"| API["Express API + @clerk/express (Render)"]
  FE -->|"Short Slug /:id"| VE["Vercel Edge Rewrite"]
  VE --> API
  API <-->|"Link Cache + Click Queue"| RD["Redis (ioredis / Upstash)"]
  API <-->|"ShortUrl, ClickEvent, User"| DB["MongoDB Atlas (Mongoose)"]
```

| Layer | Stack | Role |
| --- | --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router 7 | UI, code-split routes, guest 5-link trial |
| **Client Cache** | TanStack React Query 5 | Instant switching between Home, Dashboard, My Links, Details |
| **Auth** | `@clerk/react`, `@clerk/express` | Edge sign-in, OAuth, stateless JWT verification |
| **Backend** | Node.js, Express 4, `qrcode`, `ua-parser-js`, `bcryptjs` | Link rules, QR PNG generation, bot-filtered telemetry |
| **Cache & Queue** | Redis (`ioredis`) + L1 `Map` fallback | Hot link cache (`5m` TTL) + async click batch queue |
| **Database** | MongoDB Atlas (Mongoose) | `ShortUrl`, `ClickEvent`, and `User` collections |

---

## Workflows

### 1. Fast Redirect & Redis Click Queue

Redirects return `302` from cache without waiting on database writes. Visitor clicks queue in Redis and flush to MongoDB in batches every 5 seconds.

```mermaid
flowchart TD
  REQ["GET /:slug"] --> CACHE{"In L1 Map or Redis?"}
  CACHE -- Hit --> CHECK["Check Active / Expiry"]
  CACHE -- Miss --> MONGO["Find in MongoDB ShortUrl"]
  MONGO --> SAVE["Save to L1 + Redis (5m TTL)"]
  SAVE --> CHECK

  CHECK -- Password Needed --> HTML["Serve HTML Unlock Form"]
  CHECK -- Expired / Paused --> GONE["410 Status Page"]
  CHECK -- Valid --> BOT{"Preview Bot or Crawler?"}

  BOT -- Yes --> REDIR["302 Redirect to Destination"]
  BOT -- No --> MAX{"Has maxClicks Limit?"}

  MAX -- Yes --> ATOMIC["Atomic MongoDB $inc + ClickEvent"]
  ATOMIC --> REDIR

  MAX -- No --> QUEUE["Push to Redis snapurl:click_queue"]
  QUEUE --> REDIR
  QUEUE -. "Worker every 5s (up to 200)" .-> BULK["Lua Pop -> ClickEvent.insertMany + ShortUrl.bulkWrite"]
```

---

### 2. Guest Trial (5 Links) & Account Claiming

Guests can create up to 5 links immediately; signing in with Clerk moves those links and their clicks into their dashboard automatically.

```mermaid
sequenceDiagram
  participant G as Browser (Guest)
  participant C as Clerk Auth
  participant S as Express API
  participant M as MongoDB

  G->>S: POST /api/short_url/create (1..5)
  S->>M: Save ShortUrl + QR PNG
  S-->>G: Return snapurl/slug (Cookie 1/5..5/5)
  Note over G: At 5/5 links, UI prompts Sign Up
  G->>C: Sign up / Sign in
  C-->>G: Session JWT
  G->>S: POST /api/short_url/claim (Bearer JWT + guest shortIds)
  S->>M: Attach ShortUrl & ClickEvent to userId
  S-->>G: Sync Dashboard & My Links
```

---

## Key Features

- **5-Link Guest Trial -> Auto-Claim:** Try 5 links without an account; claim them automatically on sign-up.
- **Branded `snapurl/` Links:** Auto `nanoid` slugs or custom aliases (`2–40` chars), with self-loop & private IP blocking.
- **Link Controls:** Optional `bcrypt` password prompt, expiration days (`1–3,650`, keeps analytics), `maxClicks` cap, **Pause / Activate**, and **Edit label**.
- **QR & Telemetry:** Auto-generated PNG QR codes + bot-filtered device, browser, OS, referrer, and 14-day click charts.

---

## Project Layout

```text
├── vercel.json              # SPA routes + /:shortId -> Render edge proxy
├── FRONTEND/
│   ├── src/pages/           # Home, Features, HowItWorks, Dashboard, MyLinks, LinkDetails, Auth
│   ├── src/components/      # CreateUrlForm, UrlResult, NavBar, Footer, Layout
│   ├── src/context/         # Clerk + fallback auth bridge & guest link claimer
│   └── src/utils/           # URL validation, snapurl/ formatter, guest quota storage
└── BACKEND/
    ├── app.js               # Express entry, CORS, Clerk middleware, health & worker startup
    └── src/
        ├── models/          # ShortUrl, ClickEvent, User
        ├── services/        # redisQueue.js (L1 + Redis cache & Lua batch flusher)
        ├── controller/      # short_url, auth, user controllers
        └── routes/          # short_url (scoped rate limit), analytics, auth
```

---

## API Endpoints

| Method | Endpoint | Auth | Action |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server, MongoDB, and Redis status |
| `POST` | `/api/short_url/create` | Optional | Create short link (5 guest max) |
| `POST` | `/api/short_url/claim` | Clerk JWT | Claim guest links after sign-in |
| `GET` | `/api/short_url/my-urls` | Clerk JWT | Paginated user links + search |
| `GET` | `/api/short_url/:id/stats` | Clerk JWT | Device, browser, OS, referrer stats |
| `PATCH` | `/api/short_url/:id` | Clerk JWT | Update title, notes, or pause/activate |
| `DELETE` | `/api/short_url/:id` | Clerk JWT | Soft-delete link + clear cache |
| `GET` | `/api/analytics/dashboard` | Clerk JWT | Totals, top/recent links, 30-day series |
| `GET` | `/:id` | Public | Cached redirect (or HTML password prompt) |

---

## Quick Start

```bash
git clone https://github.com/nikhilxagr/snapurl-URL-SHORTNER.git
cd "snapurl-URL-SHORTNER"
npm install --prefix BACKEND
npm install --prefix FRONTEND
```

**`BACKEND/.env`**

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
REDIS_URL=rediss://default:<password>@<host>:6379   # optional (falls back to memory)
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

**`FRONTEND/.env`**

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_URL=http://localhost:3000
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

```bash
# Run Backend (http://localhost:3000) & Frontend (http://localhost:5173)
npm run dev --prefix BACKEND
npm run dev --prefix FRONTEND
```

---

## Contributing & License

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull request guidelines. Licensed under the [MIT License](LICENSE).

---

<div align="center">

[![GitHub Repo](https://img.shields.io/badge/Repository-snapurl--URL--SHORTNER-0f766e?style=for-the-badge&logo=github&logoColor=white)](https://github.com/nikhilxagr/snapurl-URL-SHORTNER)
[![GitHub Stars](https://img.shields.io/github/stars/nikhilxagr/snapurl-URL-SHORTNER?style=for-the-badge&color=f5b82e&logo=github&labelColor=133c37)](https://github.com/nikhilxagr/snapurl-URL-SHORTNER/stargazers)
[![Issues](https://img.shields.io/github/issues/nikhilxagr/snapurl-URL-SHORTNER?style=for-the-badge&color=14b8a6&labelColor=0f2422)](https://github.com/nikhilxagr/snapurl-URL-SHORTNER/issues)

**Built by [Nikhil Agrahari (@nikhilxagr)](https://github.com/nikhilxagr)**

![snapURL Footer](https://capsule-render.vercel.app/api?type=waving&color=0:f5b82e,50:0f766e,100:0f2422&height=130&section=footer&text=Short%20links%20with%20clear%20click%20tracking&fontSize=20&fontColor=ffffff&fontAlignY=68)

</div>
