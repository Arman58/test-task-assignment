# Withdraw — Test Task (React + Next.js)

Withdraw page with form validation, API integration (idempotency, retry), and unit tests.

## Prerequisites

- **Node.js >= 20.9.0** (Next.js 16 requires it). Check: `node -v`.
- `.nvmrc` / `.node-version` included — run `nvm use` or `fnm use` to switch.

## How to run

```bash
npm install
npm run dev
```

Open [http://localhost:3000/withdraw](http://localhost:3000/withdraw).

| Command            | Description                     |
| ------------------ | ------------------------------- |
| `npm run dev`      | Dev server (Turbopack)          |
| `npm run build`    | Production build                |
| `npm run lint`     | ESLint (flat config)            |
| `npm run typecheck`| TypeScript strict check         |
| `npm test`         | Unit tests (Jest)               |
| `npm run test:e2e` | E2E placeholder (passWithNoTests) |

## Environment variables

| Variable               | Default                  | Description                        |
| ---------------------- | ------------------------ | ---------------------------------- |
| `NEXT_PUBLIC_APP_URL`  | `http://localhost:3000`  | Base URL for SSR API calls         |

## Tech stack

- **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript 5.9**
- **Zustand 5** — client state management
- **Zod 4** — validation on both client and server
- **ESLint 9** (flat config) — lint via `eslint src`

## Architecture

```
src/
├── app/                          # Pages and API routes
│   ├── withdraw/page.tsx         # Withdraw page (assembles feature)
│   └── api/v1/withdrawals/       # Mock API (POST, GET by id)
├── features/withdraw/            # Withdraw feature
│   ├── validation.ts             # Pure validation functions
│   ├── schema.ts                 # Zod schema (uses validation.ts)
│   ├── api.ts                    # API client (idempotency, retry)
│   ├── store.ts                  # Zustand store (form + submit)
│   ├── ui/WithdrawForm.tsx       # Presentational form component
│   ├── ui/WithdrawSuccess.tsx    # Presentational success component
│   └── index.ts                  # Public API of the feature
├── shared/constants/api.ts       # Base URL, API paths
└── types/withdrawal.ts           # Domain types
```

- **Layers**: types → shared → features → app. No cross-layer imports.
- **UI components are presentational** — they receive data and callbacks via props; no store access inside.

## Key decisions

### Validation

- **Amount**: must be a number and > 0. Two-step validation with distinct errors: "Enter a number" / "Must be greater than 0".
- **Destination**: required non-empty string.
- **Confirm**: checkbox must be checked.
- Submit is disabled when form is invalid or during request.

### API integration

- **Idempotency**: every POST sends a unique `idempotency-key` header. Server returns **409** on key reuse with different payload; UI shows a clear conflict message.
- **Retry**: on network errors the client retries up to 2 times with 1 s delay. Form values are preserved.
- **Success**: after 201 the created withdrawal is displayed (id, amount, currency, destination, status).

### Double-submit protection

- `isSubmitting` flag in the Zustand store is checked **before** any other logic in `submit()`. While `true`, further calls return immediately.
- The flag is always reset in `finally`-style via try-catch, even on unhandled errors.

### UI states

`idle` → `loading` → `success` | `error`. Each state maps to a distinct UI: form, spinner text, success card, or error alert.

### Auth (mock / production approach)

- No real auth (single user, one currency, mock API).
- **Production**: use NextAuth (Auth.js); keep tokens in **httpOnly, secure, SameSite cookies** — never in `localStorage`. Forward auth from server actions / API routes.

## Tests

| Test                          | What it verifies                                  |
| ----------------------------- | ------------------------------------------------- |
| Happy path submit             | Valid form → 201 → success view with details      |
| 409 idempotency conflict      | Conflict response → clear error message           |
| API error                     | 500 response → error alert in UI                  |
| Double submit                 | Multiple clicks while loading → single fetch call |

Run: `npm test`.

## Not implemented (optional)

- Restore last withdrawal after page reload (sessionStorage + GET by id).
- Additional performance optimizations (React.memo, selector splitting).
- E2E test with Playwright.
