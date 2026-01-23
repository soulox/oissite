# Architecture – oissite

## Executive Summary
OISSite is a monolithic Next.js 15 application (React 19, TypeScript) delivering hosting and domain services. It uses the App Router for pages and server route handlers, a shadcn/ui-based component system, and WHMCS integration through API routes backed by a dedicated client.

## Technology Stack
- Framework: Next.js 15 (App Router)
- Language: TypeScript, React 19
- UI: Tailwind CSS, shadcn/ui
- Forms/Validation: React Hook Form, Zod
- State: React Context (Auth, Cookie Consent, Order)
- Integration: WHMCS via server routes and `src/lib/whmcs/client.ts`

## Architecture Pattern
Layered, component-based web application:
- Presentation: Next.js pages under `src/app` and components under `src/components`
- API layer: Next.js route handlers under `src/app/api/**/route.ts`
- Integration: `src/lib/whmcs/client.ts` accessed by API routes
- Configuration/Utilities: `src/lib/**`

## Data Architecture
No schema/migration files detected. Prisma dependency is present; if used, add `prisma/schema.prisma` and migrations. See `docs/data-models-app.md`.

## API Design
Route handlers implement REST-style endpoints grouped by domain (auth, contact, order, whmcs). See full catalog in `docs/api-contracts-app.md`.

## Component Overview
- Design primitives: `src/components/ui/*`
- Layout: `src/components/layout/*`
- Feature modules: `src/components/features/*` (about, hosting, services, whmcs, etc.)
- Order flow: `src/components/order/*`

## Source Tree
See annotated structure in `docs/source-tree-analysis.md`.

## Development Workflow
- Local: `npm run dev` with env from `.env.local`
- Lint: `npm run lint`
See `docs/development-guide.md`.

## Deployment Architecture
- Recommended: Vercel with environment variables configured
See `docs/deployment-guide.md`.

## Testing Strategy
Jest/RTL and Playwright are suggested in README, but no tests present. Add unit tests for utilities and components; integration tests for API routes; E2E for critical flows (ordering, auth).

