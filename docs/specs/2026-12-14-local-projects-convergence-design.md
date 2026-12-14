# Local Projects Convergence Design Spec

Date: 2026-12-14

## Summary

Move the **Projects** content source out of Notion into a typed, version-controlled catalog inside this repository (`src/content/projects.ts`).

Projects change infrequently and do not have Notion page bodies, so fetching them at runtime from a Notion database and caching them in Cloudflare KV adds latency, configuration surface (`NOTION_PROJECTS_DATABASE_ID`), and failure modes without product value. Converging Projects into the repository eliminates one Notion API dependency, one KV read/write path, and one Wrangler environment variable while keeping the Overview Feed product surface unchanged.

This spec supersedes the Projects-specific source-of-truth assignment in `docs/specs/2026-05-12-personal-site-overview-design.md` and `docs/specs/2026-05-18-provider-kv-cache-design.md`. Notion remains authoritative for Blog Entries and the Profile Hero.

## In Scope

- Define an app-native local Projects catalog in `src/content/projects.ts` containing all 13 public projects migrated from Notion (`NOTION_PROJECTS_DATABASE_ID`)
- Simplify `src/domains/projects/` to normalize, validate, and sort local project entries synchronously with no external source or KV cache abstraction
- Update `projectToFeedItem()` in `src/domains/feed/overview-feed.ts` to emit `source: "local"` and prefer explicit project `id` for stable Feed Item ids
- Update `src/server-handlers/home-data.ts` to call `listProjects()` directly instead of wiring a Notion project source and KV provider wrapper
- Remove the Notion projects integration (`src/integrations/notion/projects.ts` and tests), the unused KV project list cache (`src/integrations/kv/projects-cache.ts`), and `withCachedProjectSource` / `key.projects` from `src/integrations/kv/provider-wrappers.ts`
- Remove `NOTION_PROJECTS_DATABASE_ID` from `wrangler.jsonc` and regenerate `cloudflare-env.d.ts` via `pnpm cf-typegen`
- Update residual Notion-specific wording in `src/components/projects/projects-list.tsx` and project feed tests

## Out of Scope

- Changing the Overview Feed presentation, `/?type=projects` filtering, or `/projects` -> `/?type=projects` `308` compatibility redirect
- Adding standalone project detail routes
- Migrating Blog Entries or Profile Hero off Notion
- Deleting or modifying the archived Notion database itself

## Data Model & Authoring Format

Authored project entries live in `src/content/projects.ts` as a typed readonly array of `ProjectEntry`:

```ts
export type ProjectEntry = {
  id: string;
  title: string;
  description: string;
  url?: string | null;
  emoji?: string | null;
  period?: string | null;
  displayedAt?: string | null;
  presentationIntent?: "feature" | null;
};
```

Normalized domain items remain `ProjectListItem`:

```ts
export type ProjectListItem = {
  id?: string;
  title: string;
  description: string;
  url: string;
  emoji: string | null;
  displayedAt?: Date | null;
  presentationIntent?: "feature" | null;
  period?: Date | null;
};
```

### Normalization and Validation Rules

- `listProjects(entries = PROJECTS)` runs synchronously and returns `ProjectListItem[]`
- `id` values must be non-empty and unique across the catalog; duplicates or invalid date strings throw fast during test/runtime evaluation instead of producing `Invalid Date`
- `period` and `displayedAt` accept ISO date strings (e.g. `"2026-08-05"`) or `null`/`undefined`
- Projects with a valid sort timestamp (`displayedAt ?? period`) appear newest first; projects without either timestamp keep `period: null` and `displayedAt: null` and appear after timed projects
- Projects with no external link (`url: null` or `""`) normalize to `url: ""` and map to `destination: { kind: "none" }` in the Overview Feed rather than falling back to a Notion page URL

### Migration Fidelity Notes

- All 13 live projects from Notion database `63605072597640c4b666cd334b428aee` are preserved verbatim in `src/content/projects.ts` (none of the 13 pages had body blocks in Notion)
- The 5 undated projects (`Notion Blog`, `WHAT THE JIKE!`, `ilove.works`, `Intent Interceptor`, `Jikeview`) had `Period: null` in Notion and are migrated with `period: null` instead of the legacy Notion adapter's `new Date(0)` (`1970-01-01`) fallback, so they render as `"Undated"` at the bottom of the Overview Feed and participate cleanly in trailing undated masonry balancing
- `WHAT THE JIKE!` had `Link: null` in Notion and previously fell back to its private `app.notion.com` page URL; it is migrated with `url: null` so it renders as a non-clickable feed item per the Personal Site spec

## Overview Feed Integration

- `FeedItem["source"]` expands to `"local" | "notion" | SocialSource`
- `projectToFeedItem()` sets:
  - `id: \`project:${project.id || project.url || project.title}\``
  - `type: "projects"`
  - `source: "local"`
  - `metaLabel: "Project"`
- Homepage filtering (`/?type=projects`), card rendering (`titleEmoji`, `title`, `summary`, timestamp/Undated, external destination), legacy `/projects` `308` redirect, and homepage JSON-LD `CollectionPage` inclusion remain unchanged

## Runtime & Infrastructure Impact

- `home-data.ts` performs one fewer KV lookup on warm loads and one fewer Notion `databases.retrieve` + `dataSources.query` sequence on cold loads
- `wrangler.jsonc` drops `vars.NOTION_PROJECTS_DATABASE_ID`
- `cloudflare-env.d.ts` is regenerated with `pnpm cf-typegen`
- Existing stale KV key `blog2:provider:notion:projects:public:v1` becomes unused and expires naturally without requiring a destructive migration

## Verification Strategy

1. Unit tests (`pnpm test`): catalog integrity (13 migrated projects, unique ids, valid dates, undated items sorted after timed items, `url: null` -> `destination.kind === "none"`), `overview-feed`, `home-data`, `provider-wrappers`, `projects-list`
2. Static checks: `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm exec wrangler deploy --dry-run`, residue grep confirming zero active references to `NOTION_PROJECTS_DATABASE_ID`, `NotionProjectSource`, `withCachedProjectSource`, or `projects-cache`
3. Local Cloudflare Worker HTTP checks (`wrangler dev --config dist/server/wrangler.json`): verify `/`, `/?type=projects` (13 projects rendered, undated entries showing `Undated` instead of `Jan 1, 1970`, zero `app.notion.com` project links), `/projects` (`308` -> `/?type=projects`), `/api/health`, `/sitemap.xml`
