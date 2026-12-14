# Local Projects Convergence Implementation Plan

Date: 2026-12-14
Spec: `docs/specs/2026-12-14-local-projects-convergence-design.md`

## Steps

### Slice 1: Local Projects Catalog and Domain Layer

1. Update `src/domains/projects/types.ts`:
   - Add `ProjectEntry` for authored local records
   - Add optional `id?: string` on `ProjectListItem`
   - Remove `NotionProjectRecord`
2. Create `src/content/projects.ts` with all 13 public projects migrated from the live Notion database (`63605072597640c4b666cd334b428aee`).
3. Refactor `src/domains/projects/list-projects.ts`:
   - Remove Notion source and KV cache dependencies
   - Parse & validate `ProjectEntry[]` into normalized `ProjectListItem[]`
   - Sort timed entries newest first (`displayedAt ?? period`), keeping undated entries after timed entries in authored order
   - Default `listProjects(entries = PROJECTS)` to the repository catalog
4. Update `src/domains/projects/list-projects.test.ts` to cover sorting, undated ordering, `displayedAt` override, `presentationIntent`, validation errors (duplicate id / invalid date), empty input, and real catalog invariants.

### Slice 2: Feed Wiring and Notion/KV Removal

5. Update `src/domains/feed/types.ts`, `src/domains/feed/overview-feed.ts`, and `src/domains/feed/overview-feed.test.ts`:
   - Add `"local"` to `FeedItem["source"]`
   - Set `source: "local"` and `id: \`project:${project.id || project.url || project.title}\`` in `projectToFeedItem`
6. Update `src/server-handlers/home-data.ts` and `src/server-handlers/home-data.test.ts` to call `listProjects()` directly without Notion or KV wrappers.
7. Remove Notion & KV project plumbing:
   - Delete `src/integrations/notion/projects.ts`
   - Delete `src/integrations/notion/projects.test.ts`
   - Delete `src/integrations/kv/projects-cache.ts`
   - Remove `withCachedProjectSource`, `key.projects`, and Notion project imports from `src/integrations/kv/provider-wrappers.ts` and `src/integrations/kv/provider-wrappers.test.ts`
8. Update `src/components/projects/projects-list.tsx`, `src/components/projects/projects-list.test.tsx`, and `src/components/feed/overview-feed-view.test.tsx` to remove Notion-specific wording and handle projects without external links cleanly.
9. Remove `NOTION_PROJECTS_DATABASE_ID` from `wrangler.jsonc` and run `pnpm cf-typegen` to update `cloudflare-env.d.ts`.

### Slice 3: Verification and Living Docs

10. Run `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, and `pnpm exec wrangler deploy --dry-run`.
11. Run residue grep checks for removed Notion project symbols and env vars.
12. Start local Cloudflare Worker (`wrangler dev --config dist/server/wrangler.json`) and verify `/`, `/?type=projects`, `/projects` (`308`), `/api/health`, and `/sitemap.xml` via `curl` (confirming all 13 projects render, undated projects render `"Undated"`, and `WHAT THE JIKE!` has no Notion URL).
13. Update `docs/roadmap.md`, `docs/verification.md`, `docs/task-ledger.md`, and cross-references in `docs/specs/2026-05-12-personal-site-overview-design.md` and `README.md`.
