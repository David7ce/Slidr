# Changelog

All notable changes to this project are documented here.

## Unreleased

### Fixed

- A brand logo now shows top-left, at a readable size, in every theme; it was tiny or invisible.
- Cover figure: coins are solid and rest on each other, so each one hides the face of the one below.
- 9:16: comparisons stack, diagrams group instead of stretching, and card outlines show on dark themes.

### Added

- `pnpm export:deck <name-or-id> <dir>` writes a carousel as numbered PNGs without starting the app, and keeps a
  copy of the carousel in `<dir>/source` that it can restore from.
- `bars` and `choices` slides, a cover drawing, logos, icons and TikTok safe margins.
- Editing of `bars` and `choices` slides in the editor.

### Changed

- Export renders one slide at a time and waits only for the fonts in use: 13
  slides went from 136 s to 5 s, with identical output.
- The app interface uses the system font, so building needs no download.

### Fixed

- Exporting a carousel started several Chrome processes and left them running,
  and parallel screenshots could time out.

### Removed

- The compatibility layer `carousels.ts`, unused code and dependencies, and
  leftovers of the upstream paywall.

---

## [2.1.0] - 2026-09-20

The editor becomes usable without an LLM, the theme library grows, and the
renderer gets a quality pass.

### Added

- **Direct content editing** — a per-slide structured editor (`SlideEditor`)
  with fields driven by slide type, so a user can fix a typo without asking the
  model. Add-slide UI with a type picker (`AddSlideDialog`).
- **Optimistic live preview** — edits reflect in the preview and filmstrip as
  you type, before the save round-trip.
- **Three clean-room themes** — `coastal-editorial`, `terminal-green`,
  `terracotta-studio`, bringing the preset count to 14.
- **Theme-controlled brand placement** — a `> Brand Placement:` front-matter
  directive (`footer` | `corner` | `watermark` | `none`) lets a theme decide
  where the brand mark appears.
- **WCAG AA contrast checks** (`src/lib/render/contrast.ts`) — verifies every
  theme's text/background pairs meet the AA threshold; 4 low-contrast accents
  were corrected.
- **Theme-aware text fitting** — `fitHeading`/`fitBody` now use the theme's
  font's measured glyph ratio (calibrated against real browser metrics via
  `scripts/calibrate-fit.mts`) instead of a single conservative constant.
- **Full render matrix** (`scripts/render-matrix.mts`) — renders every slide
  type × aspect ratio × theme into `/tmp/slidr-matrix/` for visual review.

### Changed

- **`computeScale`** scales type by the binding (narrower) dimension instead of
  area, so `li-16:9` and `ig-9:16` no longer overflow their constrained axis.
- **`Carousel`** dropped the vestigial `isTemplate` and `tags` fields.
- **Theme layout decision** — themes tune the visual system via design tokens
  (palette, fonts, spacing, motion, brand placement); the renderer's templates
  remain the single source of layout truth. Per-slide-type overrides were
  deliberately not added.

### Fixed

- **Theme parser** silently emptied `atmosphere` on CRLF line endings; the
  parser now normalises line endings and tolerates whitespace in the
  atmosphere lookahead.

---

## [2.0.0] - 2026-09-19

The architectural pivot: the AI now writes structured content, and a
deterministic renderer draws it. See `CHANGELOG.md` for the full detail.

### Added

- **Structured slide model** — `Slide` is a 9-variant discriminated union
  (`cover`, `text`, `comparison`, `statistic`, `timeline`, `process`, `diagram`,
  `quote`, `conclusion`), replacing free-form slide HTML.
- **zod validation** — every AI payload is validated before storage; invalid
  output returns a corrective message so the model retries.
- **Deterministic renderer** — design tokens, shared primitives, and one
  template per slide type. The only place slide HTML is produced.
- **Project storage** — each carousel is a directory
  (`projects/<id>/{carousel.json, assets/, output/}`); `carousel.json` is the
  editable source of truth.
- **JPG export** alongside PNG; uploads normalised through Sharp and inlined as
  data URIs at export time.
- **Brand marks** — the brand logo now renders, replacing the name in the footer.

### Changed

- **AI tools** — `create_slide{html}` replaced by `set_carousel`, `add_slide`,
  `update_slide`, `delete_slide`, `reorder_slides`, `set_caption`, `fetch_url`.
- **System prompt** — rewritten around content strategy; never emit HTML, CSS,
  or design values.
- **Preview = export** — both render from content via `renderSlide()` →
  `wrapSlideHtml()`, so the preview is pixel-identical to the export.
- **Themes** pruned from 128 to 8 curated presets.
- **`package.json` license** corrected from `MIT` to `AGPL-3.0-or-later`.

### Removed

Licensing and Lemon Squeezy · watermarks · PDF export · social publishing ·
coding-CLI mode · analytics and calendar pages · staged actions · team · style
presets · templates gallery · background removal · image generation · markdown
import · batch generate · theme upload/community · MCP server · 120 theme
presets.

### Fixed

- **Deadlock** in project storage (`mutate()` re-acquiring the non-reentrant
  mutex) — split into `writeCarouselUnlocked()`.
- **`duplicateCarousel`** aliased slide objects instead of copying them.
- **Timeline** rendered a duplicate footer colliding with the brand footer.
- **Comparison** cards pinned to the top left ~40% dead space.
- **Turbopack** NFT tracing warning from dynamic paths in `export-slides.ts`.

---

## [2.0.0] - 2026-09-19

The architectural pivot: the AI now writes structured content, and a
deterministic renderer draws it.

### Added

- **Structured slide model** — `Slide` is a 9-variant discriminated union
  (`cover`, `text`, `comparison`, `statistic`, `timeline`, `process`, `diagram`,
  `quote`, `conclusion`), replacing free-form slide HTML.
- **zod validation** (`src/lib/slides/schema.ts`) — every AI payload is validated
  before storage; invalid output returns a corrective message so the model retries.
- **Deterministic renderer** (`src/lib/render/`) — design tokens, shared
  primitives, and one template per slide type. The only place slide HTML is produced.
- **Project storage** (`src/lib/projects.ts`) — each carousel is a directory:
  `projects/<id>/{carousel.json, assets/, output/}`. `carousel.json` is the
  editable source of truth.
- **JPG export** alongside PNG.
- **Asset pipeline** — uploads normalised through Sharp into the owning project's
  `assets/`, served via `/api/projects/[id]/assets/[name]`, inlined as data URIs
  at export time.
- **Renderer contract tests** — 26 tests covering all 9 types, all 8 aspect
  ratios, XSS escaping, and schema rejection.
- **Verification scripts** — `scripts/verify-render.mts` (visual) and
  `scripts/verify-e2e.mts` (31 assertions across storage, tools, and export).
- **ROADMAP.md** — done, pending, and deferred work.

### Changed

- **AI tools** — `create_slide{html}` replaced by `set_carousel`, `add_slide`,
  `update_slide`, `delete_slide`, `reorder_slides`, `set_caption`, `fetch_url`.
- **System prompt** — rewritten around content strategy. Hard constraint: never
  emit HTML, CSS, or design values.
- **Preview and export** both render from content via `renderSlide()` →
  `wrapSlideHtml()`, so the preview is pixel-identical to the export.
- **`src/lib/carousels.ts`** reduced to a re-export shim over `projects.ts`.
- **Themes** pruned from 128 to 8 curated presets.
- **`package.json` license** corrected from `MIT` to `AGPL-3.0-or-later`, which
  contradicted `LICENSE`.
- **Typography scale** increased for the 1080×1350 canvas; content now fills the
  available space instead of floating centred.

### Removed

- Licensing and Lemon Squeezy integration
- Watermarks (preview and export)
- PDF export
- Social publishing
- Coding-CLI mode (Antigravity, Claude Code, Codex, Gemini, Cursor, OpenCode)
- Analytics and calendar pages
- Staged actions, team, style presets, templates gallery
- Background removal and image generation
- Markdown import, batch generate, theme upload/community
- MCP server
- 120 theme presets

### Fixed

- **Deadlock** in project storage: `mutate()` held the project mutex and then
  called the public `writeCarousel()`, which acquires the same non-reentrant
  mutex. Split into `writeCarouselUnlocked()`.
- **`duplicateCarousel`** aliased the same slide objects instead of copying them.
- **Timeline** rendered a duplicate footer that collided with the brand footer.
- **Comparison** cards were pinned to the top by `align-self`, leaving ~40% dead space.
- **Turbopack** NFT tracing warning from dynamic paths in `export-slides.ts`.

## [1.1.0] - 2026-06-29

### Added

- `npm run stop` script for killing port 3000.
- `CONTRIBUTING.md` outline with code conventions.

### Changed

- Bumped version to `1.1.0`.
- Synced `package.json` repository URLs.
- Updated copyright notice in `LICENSE`.
- Synchronised theme count from 15 to 115 across `AGENTS.md` and `README.md`.
