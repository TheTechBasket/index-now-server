# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/) + [SemVer](https://semver.org/).

## [0.9.1] - 2026-12-19

### Added
- Schedule hint in the site dialog when `monthly` is selected.
- README example for submitting after a deploy with `POST /hook/:siteId`.

### Fixed
- **Weekly and monthly schedules were skipped whenever a daily run was in progress.** All three
  fire at 03:00, so with any daily site they never ran. Overlapping runs now queue.

## [0.9.0] - 2026-09-17

### Added
- **Site URLs page: per-page selector (20/30/50/100, default 20, persisted).**
- **Unified busy states on every async action** (Sync, Submit Pending, Reset, Prune, bulk
  submit/delete, per-row submit/delete, verify key, custom-URL submit, settings save, sitemap
  toggles/fixes): spinner + label swap + `aria-busy`, restored on completion.
- **Sitemaps dialog**: child sitemaps moved out of the inline accordion into a modal with
  per-sitemap include checkbox, clickable link, and URL count; opener shows included/total.
- **Cross-page bulk selection**: "Select all N matching" promotes page selection to the full
  filtered result (collected in 500-row pages, submitted/deleted in server-limit chunks).
- **Keyboard shortcuts**: `/` focuses search, `Esc` clears, arrow keys paginate,
  `Ctrl/Cmd+A` selects the page.
- **Relative dates** in Lastmod / Last seen / Submitted columns with full timestamp on hover.
- **Delete All URLs hardened**: moved from the action row into a Site Settings danger zone,
  enabled only when the site host is typed to confirm.

### Changed
- **Site URLs layout streamlined**: removed the stats bar and status pills (counts triplicated
  the same numbers); counts now live in the status filter dropdown, pending count as a badge
  on Submit Pending, totals in the page info line.
- **URL table is scrollable**: capped at 520px with sticky header (inline style, immune to
  stale Tailwind builds — the previous `max-h-[520px]` class was never emitted because
  `dist/globals.css` predated the template change).

### Fixed
- Host-mismatch banner now re-hides on clean reloads; error-row colspan corrected.
- Icon-only row/pagination buttons and search input given accessible names; toasts announced
  via `aria-live`.

## [0.8.2] - 2026-09-16

### Fixed
- **Dockerfile: removed manual node-gyp rebuild step.** The old approach fetched Node headers from
  `unofficial-builds.nodejs.org` which frequently times out in Docker builds, causing consistent
  build failures. Now uses `pnpm install` without `--ignore-scripts`, letting better-sqlite3 build
  via its own install script using official Node headers. Build time for deps layer dropped from
  ~40s+ (when it worked) to ~16s. Image size unchanged at 372MB.

## [0.8.1] - 2026-09-16

### Fixed
- **Sitemap sync, key verification, and other no-body POST actions returned 400.** The frontend
  `api()` helper always sent `Content-Type: application/json`, even on POSTs with no body. Fastify
  tried to parse the empty string as JSON and rejected it. Fixed in dashboard, site-urls, and
  settings pages.

### Added
- **API integration test suite** (58 tests). Covers every API endpoint: sites CRUD, sync, submit,
  URL management, settings, webhook, auth session, version, changelog, cron status. Runs via
  `vitest run` against an in-memory test DB.
- Extracted `buildApp()` factory from `index.ts` into `app.ts` so tests can boot the server
  without listening on a port.

## [0.8.0] - 2026-09-14

### Changed
- **UI rewritten from React SPA to EJS server-rendered pages.** Zero client-side JS bundles.
  All interactivity via inline vanilla JS (~10KB per page). CSS bundle: 8.88KB (was 475KB JS + CSS).
- Removed 12 React dependencies: react, react-dom, lucide-react, radix-ui (all packages),
  sonner, class-variance-authority, clsx, tailwind-merge, @fastify/vite, @vitejs/plugin-react.
- Added @fastify/view + ejs for server-side templates, @fastify/static for asset serving.
- Vite now builds CSS only (Tailwind). Build time: 57ms.
- Dashboard, site URLs, settings, changelog, login, 404 pages all server-rendered.
- Site URLs page uses hybrid approach: server shell + client-side URL fetch via API.
- Inline SVG icons replace lucide-react throughout.
- Benchmark suite extended with page render phases (dashboard, site-urls, settings, changelog).

### Performance
- Client payload: 0KB external JS (was 475KB raw, ~160KB gzipped).
- CSS bundle: 8.88KB (2.52KB gzipped).
- API endpoints: no regression from v0.7.1 baseline.
- Settings page render: 938 ops/s. Changelog: 1019 ops/s. Site URLs shell: 1092 ops/s.

## [0.7.1] - 2026-09-14

### Changed
- Layout lifted to App level: header, footer, version badge no longer blink on page navigation.
- MCP server redesigned with project-level tools: `get_overview` returns all sites, cron, settings,
  version, and full API reference in one call. New tools: `add_site`, `update_site`, `verify_key`
  (with deployment instructions), `get_site_detail` (config + submissions + errors in one response).
  Removed per-fragment tools (`list_sites`, `get_version`, `get_cron_status`, `get_submissions`).
- Footer info cards collapse by default for returning users (localStorage toggle).
- Dashboard cards show inline error detail for failed submissions (persistent, not just toast).
- Card header density reduced: submission level badge moved to description line.
- Empty dashboard replaced with 3-step onboarding guide.
- Dashboard filter state (search, level, status, sort, view) persisted in URL search params.
- Site URLs filter state (search, status, page) persisted in URL search params.
- Cleaned generic copy from onboarding and page headings.

## [0.7.0] - 2026-09-14

### Added
- MCP (Model Context Protocol) server for AI agent integration (`pnpm mcp` via stdio transport).
  Tools: `list_sites`, `get_site`, `get_site_urls`, `submit_site`, `sync_sitemap`, `get_submissions`, `get_cron_status`, `get_version`.
  Resource: `indexnow://sites` for reading all site data.
- `API_TOKEN` env var for programmatic API access via `Authorization: Bearer <token>` header.
  Works alongside existing cookie-based session auth without breaking it.

### Changed
- Auth preHandler accepts Bearer token in addition to session cookie (non-breaking).

## [0.6.0] - 2026-09-14

### Added
- `GET /api/sites/:id` endpoint: fetch one site without aggregating all sites.
- Benchmark suite (`bench/`) with seed script, driver, and runner for repeatable performance testing against 1M+ URLs.
- `DISABLE_CRON=true` env var to prevent scheduled jobs from running (dev/bench).
- Response compression via `@fastify/compress` (gzip/brotli).
- Code-split React routes via `React.lazy()`: main bundle 476KB to 284KB.

### Changed
- SQLite pragmas tuned: `busy_timeout=5000`, `synchronous=NORMAL`, `cache_size=64MB`, `temp_store=MEMORY`.
- Dashboard (`GET /api/sites`) cached in-memory for 15s, invalidated on writes.
- Per-site URL counts cached 15s on the URL list page.
- Host mismatch detection uses materialized `host_mismatch` column instead of 4x NOT LIKE per-row scan.
- `getSitemapWarnings` uses indexed query instead of loading all URLs into memory.
- Site URL page fetches single site via `/api/sites/:id` instead of all sites.

### Fixed
- Missing database indexes: `submitted_urls(site_id)`, `submitted_urls(site_id, submitted_at)`, `submissions(site_id)`, `submissions(created_at)`.
- Dashboard load with 1M URLs: ~2000ms to <1ms (cached), ~800ms cold.
- Site URL page first load: ~660ms to ~200ms (354K-URL site).
- Deep pagination (offset 50K): ~300ms to ~15ms.
- Search queries: ~340ms to ~42ms.

## [0.5.0] - 2026-09-02

### Added
- Cron next-run time + live progress banner for scheduled batches.
- Sitemap explorer: child-sitemap list with URL counts, per-child include/exclude filter.
- `DRY_RUN=true` dev flag (simulates IndexNow submit, sync still real) and a "DEV MODE" nav badge.
- In-app Changelog page.
- Bulk action progress counters ("Submitting 3/12").
- Dashboard "mismatched" badge when sitemap URLs point at a different host.
- GitHub stars and update-available indicator in the header (checked weekly).
- Column visibility pickers on the dashboard and site URL tables.

### Changed
- Manual submit (dashboard, site page, bulk) now requires a verified IndexNow key. Webhook and scheduled runs are unchanged.
- IndexNow 403/404 responses are retried like 429/5xx, with a status-specific error message when retries run out.
- Delete confirmations use in-app dialogs instead of `window.confirm`.

### Fixed
- Dashboard `GET /sites`: 2N+1 queries down to 2, batched.
- Sitemap/submission upserts batched (100-row chunks): 8.0s -> 3.6s sync on a 179k-URL site.
- SQLite WAL checkpointed after bulk writes (was growing unbounded, slowing reads).
- Oversized status badge in the dashboard table's Last Run column.

## [0.4.0] - 2026-08-26

### Added
- Delete-site action in the site edit dialog.
- Sitemap redirect/not-found/fetch-error Discord notification events.
- Sitemap host-mismatch and localhost-URL warnings, surfaced on the URL list page.

### Changed
- Bulk dashboard actions (submit/sync/verify) run sequentially with a small gap between sites instead of firing in parallel, avoiding rate-limit bursts.
- `.env.example` trimmed to grouped, one-line comments per variable.

### Fixed
- Docker build no longer silently succeeds on a failed `pnpm install`; install also skips the build-script approval gate on Alpine.
- Removed dead 403/429 backoff branch in cron runner (unreachable, `runSubmission` never throws).
- "Sync Sitemap" button no longer stays clickable during a sitemap-fix + re-sync, fixing a race.
- Sitemap warnings no longer full-scan the URL table on every paginated/search request.
- Bulk delete by ID now runs as one transaction instead of per-chunk commits.
- Em dashes removed from user-facing toast/banner copy.

## [0.1.0] - 2026-08-10

### Added
- Self-hosted IndexNow submission manager: site management, per-site API keys, sitemap tracking.
- Manual, scheduled (hourly/6h/daily/weekly/monthly), and webhook-triggered submissions.
- URL list with search, status filter, pagination, bulk actions (reset, prune, delete).
- Dashboard with submission stats and per-site sync status.

### Fixed
- Docker build for pnpm's build-script approval gate on Alpine (2026-08-26).

### Docs
- Simplified README; added screenshots.
