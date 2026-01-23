# Project Overview – oissite

## Summary
OISSite provides hosting and domain services with a modern Next.js stack, integrating with WHMCS for billing and provisioning workflows.

## Tech Stack
- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS, shadcn/ui
- React Hook Form, Zod

## Repository Structure
- Monolith (single part)
- See `docs/source-tree-analysis.md` for annotated tree

## Key Areas
- UI components in `src/components` (ui, layout, features, order)
- API routes in `src/app/api/**/route.ts`
- WHMCS integration in `src/lib/whmcs/client.ts`

## Links
- Architecture: `./architecture.md`
- API Contracts: `./api-contracts-app.md`
- Data Models: `./data-models-app.md`
- Source Tree: `./source-tree-analysis.md`
- Development Guide: `./development-guide.md`
- Deployment Guide: `./deployment-guide.md`

