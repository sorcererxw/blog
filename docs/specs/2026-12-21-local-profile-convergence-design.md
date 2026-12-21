# Local Profile Convergence Design Spec

Date: 2026-12-21

## Summary

Move the **Profile Hero** content source out of Notion into a typed, version-controlled module inside this repository (`src/content/profile.ts`).

The Profile Hero is a compact, infrequently changed personal introduction. Fetching a recursive Notion block tree at runtime (`NOTION_INTRO_PAGE_ID`), caching it in Cloudflare KV, and bundling a 580-line Notion block-tree renderer on `/` adds runtime latency, configuration surface, client/server bundle weight, and failure modes without product value. Converging Profile into the repository eliminates one Notion API dependency, one KV cache path, one Wrangler environment variable, and the unused Notion intro block renderer on `/` while keeping the Personal Site overview product surface intact.

This spec supersedes the Profile-Hero-specific source-of-truth assignment in `docs/specs/2026-05-12-personal-site-overview-design.md` and `docs/specs/2026-05-18-provider-kv-cache-design.md`. Notion remains authoritative solely for Blog Entries (`NOTION_BLOG_DATABASE_ID`).

## In Scope

- Define an app-native local Profile model in `src/domains/profile/types.ts` and typed content catalog in `src/content/profile.ts` migrating the live Profile Hero copy
- Add synchronous domain use case `getProfile()` and `getProfilePlainTextDescription()` in `src/domains/profile/get-profile.ts` with validation
- Refactor `src/components/home/profile-hero.tsx` to render `ProfileContent` directly inside `.frame-grimoire` with clean internal/external `SiteLink` handling
- Simplify `src/routes/index.tsx` and `src/server-handlers/home-data.ts` to read `getProfile()` synchronously with zero Notion/KV calls and zero dynamic table loading on `/`
- Delete `src/integrations/notion/home.ts`, `src/integrations/notion/home.test.ts`, `src/components/home/intro.tsx`, `src/components/home/intro-content.tsx`, `src/components/home/intro.module.css`, and `src/components/home/intro.test.tsx`
- Remove `withCachedHomeSource` and `key.home` from `src/integrations/kv/provider-wrappers.ts`
- Remove `NOTION_INTRO_PAGE_ID` from `wrangler.jsonc`, regenerate `cloudflare-env.d.ts` via `pnpm cf-typegen`, and remove `./intro.module.css` from `eslint.config.mjs`

## Out of Scope

- Changing Blog Entries Notion ingestion (`NOTION_BLOG_DATABASE_ID`) or Article Detail rendering
- Changing Overview Feed sorting, filters, Telegram ingestion, X sync, or local Projects catalog
- Deleting or modifying the archived Notion intro page itself

## Data Model

```ts
export type ProfileRichTextSegment =
  | { kind: "text"; text: string }
  | { kind: "link"; label: string; href: string; external?: boolean };

export type ProfileContent = {
  greeting: string;
  paragraphs: readonly (readonly ProfileRichTextSegment[])[];
  seoDescription?: string;
};
```

### Migration Fidelity Notes

- Preserves the live Profile Hero copy (`Hey, sorcererxw here.`, software engineer intro, links to projects, writing, Telegram, GitHub, X, and JIKE).
- Fixes legacy broken/redirected Notion links directly in-repo: `fantastic products` links internally to `/?type=projects` and `articles` links internally to `/?type=writing` (replacing the old `404` `https://sorcererxw.com/blog` link), and adds `X` (`https://x.com/sorcererxw`) alongside GitHub and JIKE.

## Verification Strategy

1. Residue grep confirming zero active references to `NOTION_INTRO_PAGE_ID`, `withCachedHomeSource`, `loadNotionHomePage`, `HomePageBlock`, `intro-content`, or `provider:notion:home` in `src/`, `wrangler.jsonc`, `cloudflare-env.d.ts`, and `eslint.config.mjs`.
2. `pnpm cf-typegen`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm exec wrangler deploy --dry-run`.
3. Cloudflare preview verification on PR #60 confirming `/` renders the local Profile Hero cleanly and `NOTION_INTRO_PAGE_ID` is absent from Worker bindings.
