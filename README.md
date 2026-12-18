# IndexNow Server

[![Release](https://img.shields.io/github/v/release/TheTechBasket/index-now-server)](https://github.com/TheTechBasket/index-now-server/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-22+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Docker image](https://img.shields.io/github/v/tag/TheTechBasket/index-now-server?label=ghcr.io&logo=docker&logoColor=white&color=2496ED)](https://github.com/TheTechBasket/index-now-server/pkgs/container/index-now-server)

Self-hosted dashboard for managing [IndexNow](https://www.indexnow.org/) submissions across multiple sites. Handles keys, sitemaps, and submission scheduling from one place. Pushes to Bing, Yandex, and every other participating engine via `api.indexnow.org`.

![IndexNow Server Dashboard](.github/screenshots/ss_1786365040.webp)

<details>
<summary>More screenshots</summary>

**URL list & site detail**
![URL list](.github/screenshots/ss_1786365133.webp)

**Edit site dialog**
![Edit site](.github/screenshots/ss_1786365161.webp)

**Settings page**
![Settings](.github/screenshots/ss_1786365182.webp)

**Login page**
![Login](.github/screenshots/ss_1786365191.webp)

</details>

## Features

- **Multi-site**: add sites, generate/rotate IndexNow keys, bulk Submit / Sync / Verify / Delete
- **Sitemap diffing**: fetches sitemaps, submits only new or changed URLs, batches up to 10,000 per request
- **Three submission modes per site**: `manual` (dashboard button), `scheduled` (hourly / 6 h / daily / weekly / monthly cron), or `webhook` (`POST /hook/:siteId` from your CMS or build pipeline)
- **Key file helper**: copy or download the exact `<key>.txt` content directly from the dashboard
- **Discord notifications**: optional webhook with per-event toggles and a test button
- **Simple auth**: optional login gate via `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Set `AUTH_ENABLED=false` to skip entirely
- **One process**: Fastify serves the API and React dashboard on a single port. SQLite, no external services

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3020
```

Add a site, host the generated key file at `https://<your-domain>/<key>.txt`, then submit.

## Auth

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AUTH_SECRET` in `.env` to enable the login gate. Leave them empty or set `AUTH_ENABLED=false` to run without auth. Changing credentials never affects your stored sites or URLs.

## Production

```bash
pnpm build
AUTH_SECRET=$(openssl rand -base64 32) pnpm start
```

See [`.env.example`](.env.example) for all options. The SQLite database lives at `./data/indexnow.db`. Back that file up and you've backed up everything.

## Docker

No clone needed, pulls the published image directly.

**`docker run`**

```bash
docker run -d \
  --name indexnow-server \
  --restart unless-stopped \
  -p 3020:3020 \
  -v indexnow-data:/app/data \
  -e AUTH_SECRET=$(openssl rand -base64 32) \
  -e ADMIN_EMAIL=admin@example.com \
  -e ADMIN_PASSWORD=your-strong-password \
  ghcr.io/thetechbasket/index-now-server:latest
```

**`docker compose`**

```bash
curl -O https://raw.githubusercontent.com/TheTechBasket/index-now-server/main/docker-compose.yml
AUTH_SECRET=$(openssl rand -base64 32) \
  ADMIN_EMAIL=admin@example.com \
  ADMIN_PASSWORD=your-strong-password \
  docker compose up -d
```

Open `http://your-server:3020` and sign in. To skip the login gate entirely, drop the `AUTH_SECRET`/`ADMIN_*` vars and add `-e AUTH_ENABLED=false` (or `AUTH_ENABLED=false` before `docker compose up -d`).

To build from source instead of pulling, clone the repo and edit `docker-compose.yml` per the comment at the top of the `indexnow-server` service.

## Submit after a deploy

Set the site's submission level to `webhook`, then call its hook as the last step of your deploy, once the new sitemap is live:

```bash
curl -fsS -X POST "https://indexnow.example.com/hook/$INDEXNOW_SITE_ID" \
  -H "X-Webhook-Secret: $INDEXNOW_WEBHOOK_SECRET"
```

With no body, the server syncs the sitemap and submits only new or changed URLs. The webhook secret is on the Settings page. Keep it in your CI secrets. Sites on `manual` or `scheduled` reject the call with a 400.

The call returns HTTP 200 even when the sitemap fetch or submission fails, so check `status` in the JSON response (`success`, `no_changes` or `error`).

## API token

Set `API_TOKEN` in `.env` to enable programmatic access to all `/api/*` endpoints via `Authorization: Bearer <token>`:

```bash
API_TOKEN=$(openssl rand -hex 32)
curl -H "Authorization: Bearer $API_TOKEN" http://localhost:3020/api/sites
```

Existing cookie-based auth continues to work unchanged.

## MCP server

IndexNow Server ships an [MCP](https://modelcontextprotocol.io/) server for AI agent integration. It connects via stdio and accesses the database directly (no HTTP round-trip).

```json
{
  "mcpServers": {
    "indexnow": {
      "command": "pnpm",
      "args": ["mcp"],
      "cwd": "/path/to/index-now-server",
      "env": { "DATABASE_PATH": "./data/indexnow.db" }
    }
  }
}
```

**Tools** (project-level, not per-site):

| Tool | Description |
|------|-------------|
| `get_overview` | Full project state: all sites, cron, settings, version, API reference. Call first. |
| `get_site_detail` | One site: config, URL counts, recent submissions, errors, key status |
| `add_site` | Add a site (auto-discovers sitemap from robots.txt) |
| `update_site` | Change submission level, cron interval, sitemap URL, name |
| `verify_key` | Check key deployment + return setup instructions |
| `submit_urls` | Submit pending URLs to search engines |
| `sync_sitemap` | Refresh URLs from sitemap without submitting |
| `get_site_urls` | Browse/search URLs with status filter and pagination |

## Stack

Fastify · Drizzle + better-sqlite3 · React + shadcn/ui + Tailwind v4 · node-cron

```
src/server/   Fastify, auth, Drizzle schema, submission engine, cron
src/client/   React SPA (Vite)
drizzle/      SQL migrations (applied automatically at boot)
```

## Contributing

PRs welcome, see [CONTRIBUTING.md](CONTRIBUTING.md). Run `pnpm exec tsc --noEmit && pnpm build` before pushing.

## Security

See [SECURITY.md](SECURITY.md). Do not open a public issue for security problems.

## License

[MIT](LICENSE)
