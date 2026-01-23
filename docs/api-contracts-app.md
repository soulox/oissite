# API Contracts – App

This document catalogs the API routes detected under `src/app/api` with their HTTP methods.

## Routes

- /api/auth/session — GET
- /api/auth/logout — POST
- /api/auth/login — POST
- /api/order/submit — POST
- /api/whmcs/tickets — GET, POST
- /api/whmcs/auth — POST
- /api/whmcs/debug-clients — GET
- /api/whmcs/services — GET
- /api/whmcs/domains — GET
- /api/whmcs/invoices — GET
- /api/whmcs/webhook — GET, POST
- /api/whmcs/test — GET, POST
- /api/whmcs/test-permissions — GET
- /api/whmcs/products — GET
- /api/whmcs/orders — GET, POST
- /api/whmcs/debug — GET
- /api/whmcs/clients — GET, POST, PUT
- /api/contact — POST

Notes:
- Methods are inferred from Next.js route handler exports (GET, POST, PUT, etc.).
