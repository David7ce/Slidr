# Slidr

Engineering standard: follow [STANDARDS.md](https://github.com/David7ce/AgenticHub/blob/main/STANDARDS.md); this file's project rules add to it.

Local-first AI carousel generator for Instagram, LinkedIn, and TikTok.

## The core invariant

> **`carousel.json` is the single source of truth. HTML is derived, never stored.**

The AI writes **content only** — never HTML, CSS, colours, fonts, or layout. The
renderer owns all visual design. If a feature needs the AI to emit markup, add a
slide type instead.

## Conventions

- Components max ~300 lines per file
- Use `cn()` from `src/lib/utils.ts`
- Types in `src/types/`, libs in `src/lib/`, components in `src/components/`
- All carousel mutations go through `src/lib/projects.ts`
- iframe slides always use `sandbox=""`
- Themes are `.md` files — never hardcode palettes in components
- Escape interpolated content with `esc()`

## Gotchas

- **`async-mutex` is not reentrant** — use the `*Unlocked` helper inside `runExclusive`
- **Puppeteer scripts must call `closeBrowser()`** or the process hangs
- **Never pipe long-running scripts through `tail`** — it buffers output

## Verification

```bash
pnpm test
pnpm exec tsx --tsconfig tsconfig.json scripts/verify-render.mts
pnpm exec tsx --tsconfig tsconfig.json scripts/verify-e2e.mts
pnpm exec next build
```

After any template change, **look at the rendered PNGs**.

## Git policy

- Author: `David7ce <david7ce@outlook.com>` — sole author, no co-author trailers
- Commit messages: imperative mood, concise

## License

Dual: code AGPL-3.0, themes/docs CC-BY-SA-4.0.
