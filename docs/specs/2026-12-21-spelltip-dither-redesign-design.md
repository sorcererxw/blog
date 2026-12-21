# SpellTip Dither Visual Redesign Spec

## Summary

Comprehensively redesign the standalone Personal Site (`sorcererxw.com`) around the **SpellTip Dither / Grimoire** visual language (`https://spelltip.com/`), translating its 1-bit stippled dither textures, sharp `0px` architectural framing, editorial serif + utilitarian monospace + clean sans typography triangle, and warm obsidian/brass dark + archival parchment/bronze light palettes across every public surface.

This is a comprehensive visual design system and presentation overhaul. Product architecture, routing, Notion/Telegram/X/local-projects data pipelines, URL-backed feed filters, TanStack Start + Cloudflare Workers runtime, KV SWR caching, edge HTML caching, SEO/GEO discovery, and zero-cost constraints remain unchanged.

## Supersedes / Updates

- Updates the visual styling layer established in `docs/specs/2026-11-25-coss-ui-migration-design.md` while keeping coss UI (`@base-ui/react` + `class-variance-authority` + Tailwind CSS v4) as the underlying accessible primitive layer.
- Updates `DESIGN.md` to establish the SpellTip Dither aesthetic as the active visual system.

## Design Philosophy

### Creative North Star: "The Dithered Grimoire"

The Personal Site should feel like an authored technical specimen book printed with 1-bit dithering discipline:

- **Sharp architectural geometry (`--radius: 0px`)**: Every card, button, tab, badge, media frame, table, quote preview, and callout uses square corners and crisp `1px` structural hairlines rather than soft rounded bubbles or drop shadows.
- **1-bit dither textures as elevation and interaction**: Depth, framing, and hover states are communicated through ordered dot-matrix stipple patterns (`.bg-dither`, `.bg-dither-subtle`, `.bg-dither-amber`, `.frame-grimoire`, `.dither-rule`) rather than Gaussian blur shadows or gradients.
- **Three-voice typography triangle**:
  - **Editorial Serif (`Instrument Serif`)** for display headlines, wordmark, article titles, and authored headings.
  - **Technical Monospace (`IBM Plex Mono`)** for navigation, filter tabs, source badges, timestamps, metadata indices, buttons, table headers, and code.
  - **Clean System Sans** for readable long-form prose, card summaries, and bilingual CJK/Latin body copy.
- **Crisp 8×8 Pixel Glyphs (`shape-rendering="crispEdges"`)**: Monochrome 1-bit pixel markers in brass/amber (`text-primary`) anchor category badges, filter tabs, and section metadata.
- **Dual-theme parity**:
  - **Dark theme (SpellTip Signature Obsidian & Brass)**: `#141413` canvas, `#171715` card surface, `#10100f` recessed stage, `#ede9dc` warm parchment ink, `#a8a396` stone secondary ink, `#d4a359` antique brass primary accent, `rgba(230, 226, 211, 0.16)` hairlines.
  - **Light theme (Archival Parchment & Burnished Bronze)**: `#f4f1e8` vellum canvas, `#faf8f2` crisp plate surface, `#ede8dc` recessed stage, `#171715` obsidian ink, `#5f5b51` warm charcoal secondary ink, `#9e6b24` burnished bronze primary accent (WCAG AA compliant), `rgba(23, 23, 21, 0.16)` hairlines.

## Dither Texture Vocabulary

Defined in `src/styles/globals.css`:

- `.bg-dither`: `4px × 4px` 1px radial stipple using `--dither-dot` for frames, bars, and texture fills.
- `.bg-dither-subtle`: low-density `4px × 4px` stipple using `--dither-dot-subtle` for recessed surfaces, callouts, and empty states.
- `.bg-dither-amber`: brass/amber `4px × 4px` stipple using `--dither-amber` for interactive hover washes, active filter indicators, and offset button shadows.
- `.frame-grimoire`: double-bordered `8px` dithered mat frame (`border: 1px solid var(--border)` outer frame + `.bg-dither` mat + inner `::before` `1px` border plate over `var(--card)`), used on the Profile Hero, `feature` feed cards, Article Detail Hero, and error/not-found boundaries.
- `.dither-rule`: `8px` tall horizontal `.bg-dither` strip bounded by `1px` top and bottom borders, separating major page sections.
- `.publication-button`: square `0px` monospace button with an offset `4px × 4px` `.bg-dither-amber` shadow layer and tactile hover/active press translation.

## Surface-by-Surface Specification

1. **Global Shell (`SiteHeader`, `SiteFooter`, `ThemeToggle`, `PublicBoundary`)**:
   - Sticky top header (`bg-background/95 backdrop-blur-xs border-b border-border`) with square-framed `/favicon.svg`, `Instrument Serif` `sorcererxw` wordmark, and square dither-hover `ThemeToggle` button.
   - Footer capped with a `.dither-rule` strip, `© 2026 sorcererxw` monospace colophon on the left, and crisp uppercase monospace `Footer site map` external links (`Jike`, `Github`, `Telegram`) with `ArrowUpRight` affordances on the right.
   - `PublicBoundary` (404 / error boundary) wrapped in `.frame-grimoire` with monospace eyebrow, `Instrument Serif` headline, and `.publication-button` actions.

2. **Profile Hero (`ProfileHero`, `HomePageContentBase`, `intro.module.css`)**:
   - Framed in `.frame-grimoire` inside the shared `max-w-6xl` site grid with a restrained internal mono header strip (`PROFILE` / `@sorcererxw`) and full Notion content rendered directly without collapsed controls.
   - Separated from `#overview` by a `.dither-rule` band.

3. **Overview Feed (`OverviewFeed`, `feed-layout-engine.ts`, `masonry-feed.module.css`)**:
   - Square coss UI `Tabs` filter bar (`All`, `Writing`, `Projects`, `Telegram`, `X`) with 8×8 pixel glyphs, `IBM Plex Mono` uppercase labels, and `.bg-dither-amber` + `border-primary` sliding active indicator.
   - Unified square feed cards (`0px` corners, `1px` border, `hover:border-primary/80` for clickable items, `.frame-grimoire` for `feature` items):
     - Optional flush top `MediaGrid` with recessed `--surface-sunken` backdrop and `border-b border-border`.
     - Card header strip with 8×8 pixel glyph + square monospace `Badge`.
     - `Instrument Serif` title (with emoji prefix when present, omitted for Telegram/untitled X items).
     - Clean sans `FeedText` summary with amber-accented rich-text links, square inline code chips, and dither-tinted blockquotes.
     - Recessed square `QuotePreview` with monospace `@handle` metadata and square `QuoteMediaGrid`.
     - Card footer strip (`border-t border-border/80 pt-3`) hosting the crawlable `<time>` destination anchor on the left and a subtle `ArrowUpRight` indicator on the right for clickable cards.
   - Masonry column gap increased to `16px` (`gap-4`) with updated heuristic metrics in `src/domains/feed/feed-layout-engine.ts` matching the new font stack and card chrome.

4. **Article Detail (`ArticleDetailView`, `article-detail-view.module.css`)**:
   - `.frame-grimoire` hero plate with full-bleed cover image, subtle dithered halftone scrim overlay, `Instrument Serif` display headline, and square-badged `IBM Plex Mono` byline.
   - Editorial reading column (`44rem` max width) with clean sans prose, `Instrument Serif` headings with amber hover `¶` anchors, square recessed code blocks with monospace language header bar + Shiki dual themes, dither-tinted italic blockquotes, square callouts/bookmarks/tables, `.dither-rule` dividers, and a `.publication-button` `"Back to writing"` footer CTA.

5. **Shared / Secondary Components (`ArticleList`, `ProjectsList`, `ThoughtsPage`, `src/components/ui/*`)**:
   - Converged onto the exact same `0px` square border, dither hover, and three-voice typography tokens.

## Product & Verification Invariants

- All Personal Site product boundaries remain intact: `/` is the sole primary public surface, `/blog` and `/stack` return `404`, `/projects` and `/thoughts` redirect `308` to filter queries, `/articles/$slug` renders full Notion detail including `<!--render-->` HTML blocks and semantic `RichContentTable` (`role="columnheader"` / `role="rowheader"`).
- All ESLint rules pass (`local/no-arbitrary-tailwind-design-tokens`, `local/no-unapproved-css-module-imports`, `local/require-cn-for-complex-classname`, `local/require-shared-link-and-image`).
- Automated tests, typecheck, lint, Vite production build, Wrangler dry-run, and local Worker HTTP/HTML checks all pass.
