# Source Tree Analysis – oissite

Annotated directory tree for the Next.js web app.

```
oissite/
├─ src/
│  ├─ app/                    # Next.js App Router: routes, pages, API handlers
│  │  ├─ api/                 # Server routes (Next.js Route Handlers)
│  │  ├─ (feature pages)…     # Marketing and product pages
│  │  └─ layout.tsx           # Root layout
│  ├─ components/             # Reusable UI + feature components
│  │  ├─ ui/                  # shadcn/ui primitives and wrappers
│  │  ├─ layout/              # Navbar, footer
│  │  ├─ features/            # Domain-specific UI (about, hosting, services, whmcs, etc.)
│  │  └─ order/               # Order flow components and steps
│  ├─ contexts/               # React Contexts (auth, cookie consent, order)
│  ├─ hooks/                  # Custom hooks (toast, WHMCS)
│  ├─ lib/                    # Utilities and configuration
│  │  ├─ config/              # Product and WHMCS config
│  │  └─ whmcs/               # WHMCS API client
│  └─ types/                  # Shared TypeScript types
├─ public/                    # Static assets
│  └─ images/                 # Images used across the site
└─ docs/                      # Generated documentation artifacts
```

Critical folders summarized:
- `src/app`: route pages and API endpoints
- `src/components/ui`: design system primitives
- `src/components/features`: product/feature-specific UI
- `src/components/order`: order and checkout flow
- `src/lib`: configuration, utilities, WHMCS client
- `src/contexts`: cross-cutting app state
- `src/hooks`: reusable hooks
- `public/images`: static assets

Entry points:
- Next.js layout: `src/app/layout.tsx`
- API: `src/app/api/*/route.ts`

Key integrations:
- WHMCS: `src/lib/whmcs/client.ts` with API routes under `src/app/api/whmcs/*`

```
