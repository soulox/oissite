# Deployment Guide – oissite

## Target platform
- Recommended: Vercel (per project README). Configure environment variables in the Vercel dashboard.

## Build and start
```bash
npm run build
npm run start
```

## Environment variables
- Copy values from local `.env.local` into your hosting provider’s env settings.
- See `env.template` for the full list (WHMCS, Mailgun, optional DB/Auth/Analytics/etc.).

## CI/CD and containers
- No CI pipelines or Docker files detected in this repo.
- If needed, add:
  - GitHub Actions under `.github/workflows/`
  - `Dockerfile` and `docker-compose.yml` for containerized deploys

## Security and secrets
- Never commit secrets.
- Rotate API keys (WHMCS/Mailgun/etc.) as needed.

