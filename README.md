# ViralLens frontend

The screens for "Chat With Your Documents": sign in, upload documents, ask questions, see the
source of every answer. Built with Next.js (App Router) and Tailwind CSS.

The backend lives in a separate repository (Express + PostgreSQL). This app only needs its address.

## Run it

You need Node 20+ and pnpm, and the backend running (default `http://localhost:3001`).

```bash
pnpm install
cp .env.example .env     # only needed if the backend is NOT on localhost:3001
pnpm dev                 # open http://localhost:3100
```

| Command          | What it does                    |
| ---------------- | ------------------------------- |
| `pnpm dev`       | development server on port 3100 |
| `pnpm build`     | production build                |
| `pnpm start`     | run the production build        |
| `pnpm typecheck` | check the TypeScript types      |

## Deploy on Vercel

1. Import this repository in Vercel (no special settings).
2. Add one environment variable: `API_URL` = the public address of the backend, for example
   `https://my-backend.example.com`.
3. Deploy.

The backend must be reachable over https and must run with `NODE_ENV=production`.

## How it works

- **Pages** (`app/`): `/login`, `/chat` (the main screen) and `/documents/<id>`. Every page except
  login sits inside `app/(app)/layout.tsx`, which checks the login, loads the documents and shows
  the sidebar.
- **No CORS, no cookie tricks:** the browser only talks to this app. `next.config.ts` forwards every
  `/api/...` request to the backend. Because it looks like one website, the login cookie just works.
- **Streaming answers:** `lib/api.ts` reads the backend's event stream and calls back for every new
  piece of text, so the answer appears while it is written.
- **Sources:** an answer contains numbers like `[1]`. `components/Answer.tsx` turns them into small
  buttons, and a click opens that passage in the right-hand panel with its document, page and version.
- **Processing state:** while a file is still being read, the sidebar asks the backend again every
  3 seconds, so "Processing..." turns into "Ready" by itself.

## Decisions

- Every page is a client page and there is no extra state library: one React context
  (`lib/app-context.tsx`) holds the user and the document list. Less to learn, less to break.
- Sign in with a cookie set by the backend (httpOnly), so no token ever sits in JavaScript.
- Tailwind with a handful of colors, no component library.

## Not built

- Chat history is one list per user, as in the backend. There are no separate conversations.
- No drag and drop for files, only a file picker.
- No tests for the screens. The backend has the tests; this app was checked by hand in the browser.

## Biggest risks

- If `API_URL` is wrong or the backend is not https in production, login silently fails: the cookie
  is only sent over https when `NODE_ENV=production`.
- A very long answer goes through Vercel's proxy. If the platform ends the request early, the user
  sees "The answer was cut off, please try again".
