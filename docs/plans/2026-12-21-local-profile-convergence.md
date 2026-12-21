# Local Profile Convergence Implementation Plan

Spec: `docs/specs/2026-12-21-local-profile-convergence-design.md`

## Slice 1: Domain Model, Local Content & Validation
1. Create `src/domains/profile/types.ts`, `src/content/profile.ts`, `src/domains/profile/get-profile.ts`, and `src/domains/profile/get-profile.test.ts`.

## Slice 2: UI, Route & Server Handler Cutover
1. Refactor `src/components/home/profile-hero.tsx` and `src/components/home/profile-hero.test.tsx` to render `ProfileContent` directly.
2. Simplify `src/routes/index.tsx`, `src/server-handlers/home-data.ts`, and `src/server-handlers/home-data.test.ts` to call `getProfile()` synchronously.

## Slice 3: Dead Plumbing Removal & Config Cleanup
1. Delete `src/integrations/notion/home.ts`, `src/integrations/notion/home.test.ts`, `src/components/home/intro.tsx`, `src/components/home/intro-content.tsx`, `src/components/home/intro.module.css`, and `src/components/home/intro.test.tsx`.
2. Remove `withCachedHomeSource` / `key.home` from `src/integrations/kv/provider-wrappers.ts` and `provider-wrappers.test.ts`.
3. Remove `NOTION_INTRO_PAGE_ID` from `wrangler.jsonc`, run `pnpm cf-typegen`, and remove `./intro.module.css` from `eslint.config.mjs`.

## Slice 4: Verification & Living Docs
1. Run residue grep, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm exec wrangler deploy --dry-run`.
2. Update `docs/roadmap.md`, `docs/specs/2026-05-12-personal-site-overview-design.md`, `docs/verification.md`, and `docs/task-ledger.md`.
3. Commit, push to PR #60, and verify Cloudflare preview deployment.
