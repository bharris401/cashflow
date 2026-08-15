<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Cashflow Predictor Project Rules

## Product goals
- Build a mobile-first cashflow forecasting app that helps users predict future balances and upcoming spending power.
- Treat this as a forecast tool, not a generic budgeting system.
- Keep the interface reusable, clean, and readable on both phone and desktop.

## Architecture expectations
- Use Next.js App Router with TypeScript.
- Use Tailwind CSS for styling and reusable component patterns.
- Add shadcn/ui patterns for cards, forms, tables, dialogs, and buttons when building UI.
- Use Lucide React icons for interface actions and status indicators.
- Use Drizzle ORM with SQLite for persistence.
- Prefer server actions and route handlers for data mutation when they fit Next.js conventions.
- Design the app to be containerized for Docker and deployed behind a reverse proxy or internal network access.

## Data model direction
- Support a single-user workflow with optional login protection later if needed.
- Store accounts, transactions, recurring entries, and forecast snapshots.
- Track both estimated and actual values on recurring items.
- Keep a running balance that is recalculated from known cash flow events.
- Support recurring items with flexible schedules, including monthly due dates and custom values.

## UI conventions
- Favor compact, mobile-friendly cards and tables with strong spacing and readable typography.
- Use reusable UI components under app-level or components/ui naming conventions.
- Keep forms simple and strongly typed.
- Show forecast results prominently with a clear balance column and date-based schedule.

## Operational standards
- Prefer small, composable files and functions over monolithic pages.
- Keep Docker configuration simple and production-friendly for a single-container deployment.
- Store data in a mounted SQLite file, not in ephemeral container storage.
- Keep the app compatible with a local development workflow and a deployable production workflow.

## Verification
- Validate changes with the relevant build or lint commands after edits.
- Prefer minimal, focused verification over broad unrelated runs.
