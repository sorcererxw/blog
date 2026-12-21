---
name: sorcererxw Personal Site
description: An exacting public identity surface styled with SpellTip's 1-bit dither grimoire craft language.
colors:
  dark:
    background: "#141413"
    foreground: "#ede9dc"
    card: "#171715"
    surface-sunken: "#10100f"
    primary: "#d4a359"
    primary-foreground: "#141413"
    muted: "#1d1d1b"
    muted-foreground: "#a8a396"
    border: "rgb(230 226 211 / 0.09)"
    ring: "#d4a359"
    dither-dot: "rgb(230 226 211 / 0.16)"
    dither-amber: "rgb(212 163 89 / 0.30)"
    dither-shadow-dot: "rgb(212 163 89 / 0.62)"
  light:
    background: "#f4f1e8"
    foreground: "#171715"
    card: "#faf8f2"
    surface-sunken: "#ece7db"
    primary: "#9e6b24"
    primary-foreground: "#faf8f2"
    muted: "#ebe6da"
    muted-foreground: "#5f5b51"
    border: "rgb(23 23 21 / 0.10)"
    ring: "#9e6b24"
    dither-dot: "rgb(23 23 21 / 0.16)"
    dither-amber: "rgb(158 107 36 / 0.22)"
    dither-shadow-dot: "rgb(158 107 36 / 0.48)"
typography:
  brand:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "1.5rem to 1.875rem"
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: "-0.02em"
  display:
    fontFamily: "IBM Plex Sans, PingFang SC, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "IBM Plex Sans, PingFang SC, sans-serif"
    fontSize: "clamp(1.5rem, 2.5vw, 2.125rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "IBM Plex Sans, PingFang SC, sans-serif"
    fontSize: "1.125rem to 1.5rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "IBM Plex Sans, -apple-system, BlinkMacSystemFont, PingFang SC, sans-serif"
    fontSize: "0.875rem to 1.03125rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "normal"
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.6875rem to 0.75rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.12em"
rounded:
  all: "0px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  2xl: "3rem"
---

# Design System: sorcererxw Personal Site

## 1. Overview

**Creative North Star: "The Dithered Grimoire"**

Inspired directly by SpellTip's (`https://spelltip.com/`) 1-bit dithered editorial aesthetic, the Personal Site pairs archival specimen-book typography with razor-sharp `0px` architectural framing and ordered dot-matrix stipple textures. It is not a rounded template blog archive, nor a SaaS landing page: the homepage frames the author's profile as a centered grimoire plate, separates it with a dithered structural rule, and opens into a unified masonry stream of writing, projects, and social notes.

**Key Characteristics:**

- **Zero border radius (`--radius: 0px`)**: Crisp architectural corners across every card, button, badge, filter tab, media frame, table, quote, and callout.
- **1-bit dither textures as craft vocabulary**: `.bg-dither`, `.bg-dither-subtle`, `.bg-dither-amber`, `.frame-grimoire`, and `.dither-rule` carry depth, framing, and hover feedback instead of blurred drop shadows or gradients.
- **Three-voice typographic hierarchy**: `Instrument Serif` for editorial headlines, `IBM Plex Mono` for technical UI controls/metadata/code, and clean system sans for bilingual CJK/Latin reading prose.
- **Crisp 8×8 pixel glyphs (`PixelGlyph`)**: Monochrome `shape-rendering="crispEdges"` SVG markers in brass/amber (`text-primary`) anchor filter tabs, source badges, and section kickers.
- **Full dual-theme parity**: SpellTip's signature obsidian/amber dark palette (`#141413` + `#d4a359`) alongside an archival warm-parchment/bronze light palette (`#f4f1e8` + `#9e6b24`).

## 2. Colors

### Dark Theme (SpellTip Obsidian & Brass)

- **Obsidian Canvas (`#141413`)**: Primary page background overlaid with subtle 4px dither stipple.
- **Lifted Plate (`#171715`)**: Cards, grimoire inner plates, and interactive controls.
- **Recessed Stage (`#10100f`)**: Code blocks, media backdrops, quoted X cards, and filter bar wells.
- **Parchment Ink (`#ede9dc`)**: Primary headings, body copy, and high-contrast text.
- **Warm Stone (`#a8a396`)**: Secondary summaries, timestamps, and metadata.
- **Antique Brass (`#d4a359`)**: Primary accent, pixel glyphs, active filter state, hover borders, and amber dither washes.
- **Hairline Rule (`rgb(230 226 211 / 0.16)`)**: Crisp `1px` structural borders.

### Light Theme (Archival Parchment & Burnished Bronze)

- **Vellum Canvas (`#f4f1e8`)**: Primary daytime page background with subtle 4px dither stipple.
- **Ivory Plate (`#faf8f2`)**: Elevated card plates and grimoire interiors.
- **Recessed Paper (`#ece7db`)**: Code blocks, table headers, media wells, and callouts.
- **Obsidian Ink (`#171715`)**: Primary text and display titles.
- **Charcoal Stone (`#5f5b51`)**: Secondary copy and metadata (WCAG AA compliant).
- **Burnished Bronze (`#9e6b24`)**: Daytime brass accent calibrated for AA contrast on warm paper.
- **Hairline Ink (`rgb(23 23 21 / 0.16)`)**: Crisp `1px` structural borders.

## 3. Typography

- **Brand Wordmark (`--font-serif`)**: Self-hosted `Instrument Serif` (400 normal) reserved exclusively for the `sorcererxw` masthead wordmark.
- **Headings & Body Prose (`--font-heading` / `--font-sans`)**: Self-hosted `IBM Plex Sans` (400, 500, 600) with native CJK sans fallbacks (`PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `Noto Sans CJK SC`). Provides unified bilingual Chinese/English rhythm across Profile Hero, feed card titles (`600`), article headlines (`600`), and reading prose (`400`, `1.75`–`1.85` line height).
- **UI Chrome, Metadata & Code (`--font-mono` / `--font-code`)**: Self-hosted `IBM Plex Mono` (400, 500, 600) sharing the exact IBM Plex design lineage with body text. Used in uppercase with wide tracking (`0.12em`–`0.16em`) and `tabular-nums` for filter tabs, source badges, timestamps, table headers, buttons, captions, and code blocks.

## 4. Dither Elevation & Framing

Depth comes from structural `1px` borders, tonal step changes (`--surface-sunken` -> `--background` -> `--card`), and ordered dither textures rather than soft blur shadows:

- **`.frame-grimoire`**: Double-bordered `9px` outer mat filled with `.bg-dither` wrapping an inner `1px`-bordered `var(--card)` plate. Used for the Profile Hero, `feature` feed cards, Article Detail Hero, and `PublicBoundary`.
- **`.bg-dither-shadow` (Card Hover Float)**: Staggered 2-layer `6px × 6px` ordered dither shadow plane behind clickable cards; on hover/focus, the card lifts up-left (`-4px, -4px`) while the dither shadow emerges down-right (`+8px, +8px`) for crisp tactile floating parallax without blur shadows.
- **`.dither-rule`**: Borderless `6px` horizontal `.bg-dither` strip softly separating major page regions and Notion dividers.
- **`.bg-dither-amber`**: Brass/amber `4px` stipple wash applied to interactive hover states, active filter tab indicators, and button shadows.
- **`.publication-button`**: Square monospace CTA with a `4px 4px` amber dither offset shadow and crisp tactile translate on hover/press.

## 5. Components

- **Header (`SiteHeader`)**: Sticky `1px`-bordered bar (`bg-background/95`) with square-framed `/favicon.svg` emblem, `Instrument Serif` wordmark, and square dither-hover `ThemeToggle`.
- **Footer (`SiteFooter`)**: Capped by a full-width `.dither-rule`, displaying `© 2026 sorcererxw` and external `Footer site map` links (`Jike`, `Github`, `Telegram`) in tracked uppercase monospace with `ArrowUpRight` icons.
- **Overview Feed (`OverviewFeed`)**:
  - Square coss UI `Tabs` filter bar (`All`, `Writing`, `Projects`, `Telegram`, `X`) with 8×8 pixel glyphs and sliding `.bg-dither-amber` active indicator.
  - Unified `0px` cards (`gap-4` masonry) with recessed `MediaGrid`, pixel-glyph `Badge`, `Instrument Serif` title, sans summary, recessed square `QuotePreview`, and bottom hairline footer carrying the crawlable `<time>` destination anchor + `ArrowUpRight` indicator.
- **Article Detail (`ArticleDetailView`)**: `.frame-grimoire` hero plate with dithered cover scrim, `44rem` reading measure, square language-headed Shiki code blocks on `--surface-sunken`, italic dither-tinted blockquotes, square semantic tables, and `.publication-button` `"Back to writing"` CTA.
