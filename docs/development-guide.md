# Development Guide – oissite

## Prerequisites
- Node.js 18+
- npm

## Setup
1) Clone and install
```bash
npm install
```

2) Environment variables
- Copy `env.template` to `.env.local` and fill values:
```bash
# PowerShell
Copy-Item env.template .env.local
```

Key groups (see `env.template` for full list):
- WHMCS: `WHMCS_URL`, `WHMCS_API_IDENTIFIER`, `WHMCS_API_SECRET`, `WHMCS_API_ACCESS_KEY`, `WHMCS_VERSION`, `WHMCS_WEBHOOK_SECRET`
- Products (public): `NEXT_PUBLIC_WHMCS_*_PID`
- Mailgun: `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `MAILGUN_FROM_EMAIL`, `MAILGUN_FROM_NAME`
- Optional: `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, Stripe/PayPal, Analytics, Sentry, AWS, Redis, rate limiting, session, etc.

## Commands
```bash
npm run dev     # Start dev server (http://localhost:3000)
npm run build   # Production build
npm run start   # Start production server
npm run lint    # ESLint (Next.js + TS rules)
```

## Project structure (high level)
- `src/app`: Next.js App Router pages and API route handlers
- `src/components`: UI, layout, feature, and order components (shadcn/ui based)
- `src/lib`: config, utilities, WHMCS client
- `src/contexts`, `src/hooks`, `src/types`
- `public/`: static assets

## Notes
- Next.js config: `next.config.ts`
- ESLint flat config: `eslint.config.mjs` (ignores `.next`, `out`, `build`)
- TypeScript config: `tsconfig.json`

