# SpellTip Dither Redesign Implementation Plan

Spec: `docs/specs/2026-12-21-spelltip-dither-redesign-design.md`

## Slice 1: Fonts, Tokens, Dither Utilities & coss UI Primitives

1. Replace `@fontsource/libre-bodoni` and `@fontsource/courier-prime` with `@fontsource/instrument-serif` and `@fontsource/ibm-plex-mono` in `package.json`.
2. Rewrite `src/styles/globals.css` with SpellTip dark (`#141413` / `#d4a359`) and archival parchment light (`#f4f1e8` / `#9e6b24`) semantic tokens, `--radius: 0px`, three-voice font mapping (`--font-heading`, `--font-sans`, `--font-mono`/`--font-code`), and dither utilities (`.bg-dither`, `.bg-dither-subtle`, `.bg-dither-amber`, `.frame-grimoire`, `.dither-rule`, `.publication-button`, `.publication-link`).
3. Create `src/components/ui/pixel-glyph.tsx` with crisp 8×8 `crispEdges` SVG glyphs.
4. Update coss UI primitives (`card.tsx`, `button.tsx`, `badge.tsx`, `tabs.tsx`, `segmented-control.tsx`, `separator.tsx`, `table.tsx`) to `0px` architectural geometry, monospace UI chrome, and dither hover/active treatments.

## Slice 2: Shell, Profile Hero & Overview Feed

1. Redesign `src/routes/__root.tsx`, `src/components/shell/site-header.tsx`, `src/components/shell/site-footer.tsx`, `src/components/shell/theme-toggle.tsx`, and `src/components/shell/public-boundary.tsx`.
2. Redesign `src/components/home/profile-hero.tsx`, `src/components/home/intro-content.tsx`, and `src/components/home/intro.module.css` with `.frame-grimoire`, dither rules, and three-voice typography.
3. Redesign `src/components/feed/overview-feed-view.tsx` and `src/components/feed/masonry-feed.module.css` with pixel-glyph filter tabs, architectural square cards, `.frame-grimoire` feature cards, recessed media/quote frames, and card footer timestamp links.
4. Update `src/domains/feed/feed-layout-engine.ts` font/chrome estimates to align with the new typography and `16px` column gap.

## Slice 3: Article Detail & Shared Views

1. Redesign `src/components/article/article-detail-view.tsx` and `src/components/article/article-detail-view.module.css` with `.frame-grimoire` hero, dithered cover scrim, square code/table/callout/bookmark/blockquote styling, and `.publication-button` return CTA.
2. Converge `src/components/article/article-list.tsx`, `src/components/projects/projects-list.tsx`, and `src/components/thoughts/thoughts-page.tsx` onto the SpellTip dither tokens.

## Slice 4: Tests, Design Docs & Verification

1. Update component unit tests (`site-shell.test.tsx`, `overview-feed-view.test.tsx`, etc.) for intentional visual class updates while keeping all behavioral and accessibility assertions strict.
2. Update `DESIGN.md` to document the SpellTip Dither design system.
3. Run `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, and `pnpm exec wrangler deploy --dry-run`.
4. Start the built Worker locally with `wrangler dev --config dist/server/wrangler.json` and run `curl` + HTML inspections across `/`, `/?type=writing`, `/?type=projects`, `/articles/...`, `/blog` (404), and `/api/health`.
5. Update `docs/roadmap.md`, `docs/verification.md`, and `docs/task-ledger.md`.
