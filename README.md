# Cashflow Predictor

A mobile-first cashflow forecasting app built with Next.js, Tailwind CSS, Drizzle ORM, SQLite, and Docker. The app focuses on forecasting balances and spending power rather than general budgeting.

## Features

- Running balance projection over time
- Manual one-off entries and recurring items
- Estimated vs actual values for recurring expenses
- Mobile-friendly, reusable dashboard components
- Single-user SQLite database suitable for local or internal deployment
- Docker-friendly container configuration for Unraid or similar hosts

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style reusable components
- Lucide React icons
- Drizzle ORM
- SQLite

## Local development

```bash
npm install
npm run dev
```

On Windows, use the direct Next CLI form in the scripts above to avoid npm/PowerShell argument parsing issues. The app should be available at http://127.0.0.1:3000

## Docker

```bash
docker compose up --build
```

The app will run on port 3000 and persist SQLite data in the local `data` directory.

Set `CASHFLOW_PASSWORD` in your Compose environment before starting the app. `AUTH_SECRET` is optional but recommended; use a long random value so login cookies stay signed independently from the password.

## Notes

This is intentionally a single-user forecast tool. If needed later, login protection can be added in front of the app without redesigning the core data model.
