# Personal Site Roadmap

## Mission

Maintain the standalone Personal Site application in `/Users/sorcererxw/repo/sorcererxw/blog`, deployed on Cloudflare.

The product direction is now overview-first: one public homepage with a Profile Hero and unified masonry Overview Feed for writing, projects, and social posts.

## Architecture Direction

- `docs/specs/2026-11-25-vite-tanstack-start-cloudflare-design.md` supersedes the OpenNext + Next.js runtime direction and makes Vite 8 + TanStack Start + native Cloudflare Workers (`@cloudflare/vite-plugin`) the active platform target
- the rebuild keeps the Personal Site product model from `docs/specs/2026-05-12-personal-site-overview-design.md`
- `docs/specs/2026-05-17-telegram-public-page-runtime-ingestion-design.md` replaces the checked-in Telegram snapshot flow with runtime public-page crawling cached via `BLOG_CACHE` KV SWR
- `docs/specs/2026-05-18-provider-kv-cache-design.md` keeps external provider caching at the route assembly boundary through thin `BLOG_CACHE` wrappers instead of embedding cache policy inside Notion or Telegram providers
- `docs/specs/2026-11-25-zero-cost-performance-optimization-design.md` upgrades `BLOG_CACHE` provider wrappers to logical SWR with incremental Telegram refresh, adds single-key X feed snapshots (`social:x:feed:v1`), adds free build-scoped Cloudflare `caches.default` HTML edge caching in `src/server.ts`, slims Shiki to `shiki/core` with a singleton highlighter, and fixes `/media/$id` edge/browser caching and redundant `/media/` `srcSet` markup with zero cost changes
- `docs/specs/2026-11-25-coss-ui-migration-design.md` supersedes HeroUI v3 and adopts coss UI (`https://coss.com/ui`, built on `@base-ui/react` + Tailwind CSS v4 + `class-variance-authority`) with local registry primitives under `src/components/ui/*`
- `docs/specs/2026-12-21-spelltip-dither-redesign-design.md` redesigns the entire public presentation layer around SpellTip's (`https://spelltip.com/`) 1-bit dither grimoire aesthetic (`--radius: 0px`, `.frame-grimoire`, `.bg-dither*`, `.dither-rule`, 8×8 crisp pixel glyphs, `Instrument Serif` + `IBM Plex Mono` + system sans, obsidian/brass dark + archival parchment/bronze light palettes) while retaining coss UI primitives and all product/runtime invariants
- `docs/specs/2026-12-14-local-projects-convergence-design.md` converges Projects out of Notion into the repository-owned typed catalog `src/content/projects.ts`, removing `NOTION_PROJECTS_DATABASE_ID`, the Notion projects adapter, and the KV project provider wrapper
- `docs/specs/2026-12-21-local-profile-convergence-design.md` converges Profile Hero out of Notion into the repository-owned typed module `src/content/profile.ts`, removing `NOTION_INTRO_PAGE_ID`, `src/integrations/notion/home.ts`, `withCachedHomeSource`, and the homepage Notion block/table rendering path
- repository extraction from `tempura/web/apps/blog2` to standalone `/Users/sorcererxw/repo/sorcererxw/blog` happened on 2026-05-04 with `blog2` history preserved
- the previous Astro and OpenNext + Next.js migrations remain historical context, not the target architecture

## Documentation Shape

- active design and plan docs stay in `docs/specs/` and `docs/plans/`
- superseded migration and product-history docs live under `docs/archive/specs/` and `docs/archive/plans/`
- route-specific docs for removed public pages also move to `docs/archive/`
- future agents should read archived docs only when a task explicitly needs historical context
- living state stays in `docs/roadmap.md`, `docs/task-ledger.md`, and `docs/verification.md`

## Current Product Boundaries

Included:

- one primary public homepage
- Profile Hero authored in-repo under `src/content/profile.ts`
- Overview Feed built from writing, projects, and social posts
- article detail pages as deep-linked Content Details
- proxy-owned compatibility redirects for supported old non-blog archive and locale routes
- sitemap and metadata
- content normalization from multiple sources
- translation and related async workflows
- image metadata support for rendered content

Excluded:

- `fusink`
- route management/admin tooling
- generic OAuth/admin flows from the old backend
- non-blog backend products
- standalone social-post detail pages
- Stack Inventory page, navigation, and Stack-specific provider/cache pipeline

## Source of Truth and Storage

- Source of truth for Profile Hero: repository-owned `src/content/profile.ts` (under `docs/specs/2026-12-21-local-profile-convergence-design.md`), read synchronously with no Notion API call or KV wrapper
- Source of truth for Blog Entries: Notion through Wrangler-owned `NOTION_BLOG_DATABASE_ID`
- Source of truth for Projects: repository-owned `src/content/projects.ts` (under `docs/specs/2026-12-14-local-projects-convergence-design.md`), read synchronously with no Notion API call or KV wrapper
- Source of truth for Social Posts: their external Social Sources; Telegram currently uses public `t.me/s/tech_bb` pages
- App-owned derived storage: Cloudflare KV or the existing storage abstraction
- Public route provider acceleration: Cloudflare KV wraps external providers at assembly time with a ten minute logical freshness window, 7-day physical retention, and `waitUntil` SWR background revalidation (plus incremental page-1 Telegram refresh and daily full reconcile)
- X Social Post reads use a single durable `social:x:feed:v1` snapshot key in `BLOG_CACHE` (with bulk KV fallback and lazy backfill), eliminating N+1 sequential KV reads on `/`
- Worker edge HTML caching: `src/server.ts` uses free Cloudflare `caches.default` keyed by compile-time `__APP_BUILD_ID__` + canonical path/filter query for public HTML documents and `/sitemap.xml` with 10-minute logical freshness and `waitUntil` SWR, bypassing server-function/non-HTML requests
- Overview Feed Index freshness target: ten minutes
- Telegram public-page crawl freshness target: ten minutes through `BLOG_CACHE` KV SWR with incremental `knownIds` refresh
- Future escape hatch: optional partial migration to D1 if KV-only storage becomes too awkward for async workflows

## Milestones

### M0: Documentation and Operating Harness

Status: Done

Goals:

- establish the design spec
- establish `AGENTS.md`
- establish roadmap, task ledger, and verification docs
- create a working execution harness for future agents

Exit criteria:

- the operating docs exist at the standalone repo root and under `docs/`
- future work can be executed without rereading the entire repository

### M1: App Foundation

Status: Done for the active OpenNext + Next.js runtime baseline

Goals:

- preserve the current Personal Site public behavior while the framework baseline moves to Next.js App Router + OpenNext on Cloudflare Workers
- keep the shared domain/integration code reusable during the route-layer cutover
- configure the OpenNext/Cloudflare deployment baseline
- establish the target env and binding model
- preserve base layout, shell, logging, and boundary behavior during the migration

Exit criteria:

- the app builds
- the app can run locally
- the app can be deployed to Cloudflare in a minimal OpenNext-backed state
- remaining developer-experience polish can be deferred if it does not block public-read migration

### M2: Public Read Path

Status: Superseded by M2a

Goals:

- implement article listing
- implement article detail rendering
- implement projects
- implement sitemap
- implement Notion fetch + normalization + KV-backed caching

Exit criteria:

- main public pages render from `blog2`
- public read traffic no longer requires the old public blog backend for these slices

### M2a: Personal Site Overview

Status: Implemented locally, pending deploy verification

Goals:

- implement the Notion-backed Profile Hero
- implement the normalized Overview Feed Index
- render one masonry Overview Feed from Blog Entries, Projects, and Social Posts
- support Feed Filters on `/` without reintroducing public archive pages
- preserve article detail pages as Content Details
- convert supported old archive pages into Compatibility Routes while keeping `/blog` absent

Exit criteria:

- `/` is the primary public product surface
- feed sorting follows Displayed Time rules
- untimed items appear at the bottom
- `/blog` returns `404`, while `/projects` and `/thoughts` no longer render primary archive experiences
- verification covers tests, HTTP checks, and browser rendering

### M3: Secondary Public Features

Status: In progress, with Telegram public-page runtime ingestion and sitewide SEO/GEO discovery hygiene implemented locally and pending deploy verification

Goals:

- implement thoughts / Telegram-driven public content from public pages
- implement X as a fixed Social Source for `https://x.com/sorcererxw` through daily cron-backed KV state
- render X quote posts with one-level quoted post previews instead of raw quoted `t.co` links
- introduce Cloudflare-backed image delivery for public media surfaces
- add image metadata support
- restore required SEO, comments, and route compatibility details
- land the approved search-native SEO slice with one narrow engineer-facing query wedge before any broader content-taxonomy expansion
- keep current Personal Site discovery explicit for search crawlers and AI answer engines through structured data, robots, sitemap, and `llms.txt`
- advertise agent discovery resources from the homepage with RFC 8288 `Link` headers and an RFC 9727 `/.well-known/api-catalog`

Exit criteria:

- public behavior approaches feature parity with the current blog

### M4: Async Workflow Migration

Status: Not started

Goals:

- migrate translation jobs
- migrate retranslate capability
- migrate Telegram refresh jobs
- migrate content refresh and invalidation flows

Exit criteria:

- the old Go blog backend is no longer required for the public blog domain

## Sequencing Rules

- prefer vertical slices that can be deployed and verified independently
- avoid broad platform work before a public feature requires it
- keep the first version simple, especially around storage and infra
- document migration findings as they are discovered

## Known Architectural Constraints

- Personal Site product, not a public-blog-only product
- Notion remains authoritative for Blog Entries; Profile Hero (`src/content/profile.ts`) and Projects (`src/content/projects.ts`) are authored in-repo
- KV remains the default storage choice unless docs are updated
- legacy code is reference material, not target architecture
- the active framework platform is Vite 8 + TanStack Start deployed natively on Cloudflare Workers via `@cloudflare/vite-plugin`
- Wrangler enters through checked-in `src/server.ts`, which applies legacy `308` redirects, build-scoped Cloudflare `caches.default` SWR HTML caching, delegates SSR/server routes to `@tanstack/react-start/server-entry`, and owns the `0 18 * * *` scheduled X sync cron handler
- runtime variables are defined through Wrangler `vars` and `secrets.required`, accessed natively via `cloudflare:workers` (`env`, `waitUntil`) in `src/lib/cloudflare-env.ts`; there is no repo-local `src/config` package
- runtime integrations must not synthesize content when source configuration is missing
- `/sitemap.xml` is runtime-generated so Cloudflare builds do not require `NOTION_SECRET`, while runtime requests still require valid Notion configuration
- compatibility redirects are implemented in `src/lib/legacy-redirects.ts` and executed in `src/server.ts`, not standalone pages or route handlers; `/blog` is intentionally not redirected
- article detail pages may render trusted authored HTML only from Notion `html` code blocks whose text starts with `<!--render-->`; all other code blocks remain display code
- UI primitives and design tokens use coss UI (`@base-ui/react` + `class-variance-authority` + Tailwind CSS v4) under `docs/specs/2026-11-25-coss-ui-migration-design.md`; local registry components live in `src/components/ui/*`, while `@heroui/react`, `@heroui/styles`, `tailwind-variants`, and `src/components/heroui/` are removed from the active source tree
- Overview Feed layout estimates are browser-owned under `docs/specs/2026-11-25-masonry-layout-optimization-design.md`; Content Sources provide standard Feed Items, SSR uses a single-column fallback, and hydrated tablet/desktop masonry uses a zero-dependency heuristic estimator calibrated by single-pass batched DOM height measurement plus trailing undated LPT balancing (`@chenglou/pretext` removed)
- Overview Feed cards use client-side card-surface navigation, while the SEO-visible destination anchor lives on the timestamp to avoid nested `<a>` markup around rich-text links
- ordinary app/domain component styling should use inline Tailwind utilities; CSS modules are reserved for rich text selectors, generated markup selectors, animation keyframes, and documented exceptions; font size, tracking, leading, padding, margin, gap, rounded, and ring utilities should use named Tailwind/coss UI tokens rather than arbitrary values (official coss UI registry primitives under `src/components/ui/` are exempt from the arbitrary token lint rule)
- current SEO/GEO discovery is defined by `docs/specs/2026-05-18-sitewide-seo-geo-design.md`; filter URLs are browse states that canonicalize to `/`, while sitemap discovery remains `/` plus article detail URLs
- homepage browser/social metadata derives directly from the synchronous in-repo `src/content/profile.ts` module without network or KV reads; feed-backed `CollectionPage` / `ItemList` JSON-LD is assembled in the rendered route body, not in `generateMetadata()`
- homepage agent discovery uses `Link` headers for `api-catalog`, `service-doc`, and `describedby`; the API catalog remains a narrow linkset over existing public resources

## Active Priorities

1. use `docs/specs/2026-05-12-personal-site-overview-design.md` as the active product spec
2. keep Vite 8 + TanStack Start + native Cloudflare Workers (`@cloudflare/vite-plugin`) as the active runtime direction
3. preserve article details, SEO/GEO discovery, and old-route compatibility while verifying Cloudflare preview/production deployment
4. keep Telegram social content on the runtime public-page crawler with `BLOG_CACHE` KV SWR
5. keep X Social Source sync on the daily `0 18 * * *` cron + `social:x:feed:v1` snapshot without adding homepage-time X API calls

## Open Questions

- exact production X API secret provisioning for the fixed `sorcererxw` owned-read source
