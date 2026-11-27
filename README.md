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
- DaisyUI controls with reusable React wrappers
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

## Published image for Unraid

The `Publish Docker image` GitHub Actions workflow builds the Dockerfile on pushes to `master` and publishes `ghcr.io/bharris401/cashflow:latest` plus a `sha-<commit>` tag. It can also be run manually from the Actions tab on `master`. Authentication uses GitHub's automatic `GITHUB_TOKEN`; no registry secret needs to be added. The image targets Linux amd64 for an Intel/AMD Unraid server.

After the first successful workflow run, open the `cashflow` package on your GitHub profile. For pulls without a registry login, change the package visibility to Public in Package settings. This makes the application image publicly downloadable; passwords and database files must remain runtime configuration and mounted data. Alternatively, keep it private and authenticate Unraid to GHCR with a classic personal access token with `read:packages` permission.

In Compose Manager Plus, use this Compose configuration (the Compose and Env files can stay in the plugin's own stack directory):

```yaml
services:
  cashflow:
    image: ghcr.io/bharris401/cashflow:latest
    container_name: cashflow-predictor
    restart: unless-stopped
    ports:
      - "3100:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: /data/cashflow.db
      CASHFLOW_PASSWORD: ${CASHFLOW_PASSWORD:?Set CASHFLOW_PASSWORD}
      AUTH_SECRET: ${AUTH_SECRET:?Set AUTH_SECRET}
      AUTH_COOKIE_SECURE: "false"
      TZ: America/New_York
    volumes:
      - /mnt/user/appdata/cashflow:/data
```

Set `CASHFLOW_PASSWORD` and a long random `AUTH_SECRET` in the stack's Env tab. The `AUTH_COOKIE_SECURE: "false"` setting supports local HTTP; use `"true"` when accessing through an HTTPS reverse proxy.

Before first startup, create `/mnt/user/appdata/cashflow` and give UID/GID `1000:1000` write access. The persistent database is `/mnt/user/appdata/cashflow/cashflow.db`; no source checkout is needed on Unraid. If moving an existing database, stop the old app and copy its database into that path before starting the new container.

After pushing updates to `master`, wait for the image workflow to succeed, then use Pull followed by Up in Compose Manager Plus. Back up the data folder before updates. To roll back the application image, replace `latest` with a previously published `sha-<commit>` tag; database schema changes may require restoring a matching backup.

## Notes

This is intentionally a single-user forecast tool. If needed later, login protection can be added in front of the app without redesigning the core data model.
