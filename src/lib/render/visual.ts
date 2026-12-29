/**
 * Visual slide types: bars, choice tiles and the cover's stacked figure.
 *
 * As everywhere else, the content only says what (labels, numbers, which series,
 * which icon); colours, sizes and drawing are decided here.
 */
import type { BarsSlide, ChoicesSlide, CoverFigure, SlideIcon } from "@/types/carousel";
import type { RenderTokens } from "./tokens";
import type { TemplateContext } from "./templates";
import { esc, shell } from "./primitives";
import { fitHeading } from "./fit";

/** One colour per series, so a thing keeps its colour from slide to slide. */
const SERIES_ON_DARK = ["#ff9a6b", "#7fc4ff", "#ffe066", "#5bff8a"];
const SERIES_ON_LIGHT = ["#b4441a", "#1b64b0", "#8a6a00", "#137a3c"];

function isDark(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

function seriesColor(series: number | undefined, t: RenderTokens): string {
  if (series === undefined) return t.colors.accent;
  const set = isDark(t.colors.background) ? SERIES_ON_DARK : SERIES_ON_LIGHT;
  return set[series % set.length];
}

const ICONS = {
  puzzle: `<path d="M4 4h5a3 3 0 1 0 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6z" fill="currentColor"/>`,
  bolt: `<path d="M13 2 4 14h6l-1 8 11-13h-7z" fill="currentColor"/>`,
  swap: `<path d="M3 8h15m-4-5 5 5-5 5M21 16H6m4-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="2.6"/>`,
  frame: `<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="4 2.6"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/>`,
} as Record<SlideIcon, string>;

const line = (d: string) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
Object.assign(ICONS, {
  eye: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"),
  ear: line("M6 9a6 6 0 1 1 12 0c0 4-4 5-4 8a3.5 3.5 0 0 1-7 0m2-8a3 3 0 0 1 6 0"),
  yes: line("M4 13l5 5L20 6"),
  half: line("M4 12c3-4 5-4 8 0s5 4 8 0"),
  no: line("M6 6l12 12M18 6L6 18"),
});

const icon = (name: SlideIcon, size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;">${ICONS[name]}</svg>`;

/** An uploaded logo on a dark-or-light chip, so it reads on any tile colour. */
const logoChip = (src: string, size: number, t: RenderTokens) =>
  `<span style="flex-shrink:0; display:flex; padding:${size * 0.16}px; border-radius:${size * 0.24}px; background:${t.colors.background};"><img src="${esc(src)}" alt="" style="width:${size}px; height:${size}px; object-fit:contain;" /></span>`;

/** Eyebrow and title at the top, the drawing in the middle, the takeaway below. */
function frame(
  slide: BarsSlide | ChoicesSlide,
  ctx: TemplateContext,
  visual: string
): string {
  const t = ctx.tokens;
  const width = t.width - (t.safe ? t.safe.left + t.safe.right : t.pad * 2);
  const size = fitHeading(slide.title, t.sizes.h1 + 8, width, t.height * 0.2, 1.08, t.fonts.heading);
  const inner = `
    <div style="display:flex; flex-direction:column; gap:${t.gap * 0.6}px;">
      ${slide.eyebrow ? `<div style="font-size:30px; font-weight:700; color:${t.colors.accent};">${esc(slide.eyebrow)}</div>` : ""}
      <h2 style="margin:0; font-family:${t.fonts.headingStack}; font-size:${size}px; font-weight:800; line-height:1.08; letter-spacing:-0.03em;">${esc(slide.title)}</h2>
    </div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:center; gap:${t.gap}px;">${visual}</div>
    <div style="display:flex; flex-direction:column; gap:${t.gap * 0.4}px;">
      ${slide.takeaway ? `<div style="font-size:40px; font-weight:700; line-height:1.3;">${esc(slide.takeaway)}</div>` : ""}
      ${slide.footnote ? `<div style="font-size:25px; line-height:1.4; opacity:0.65;">${esc(slide.footnote)}</div>` : ""}
    </div>`;
  return shell(inner, ctx);
}

export function renderBars(slide: BarsSlide, ctx: TemplateContext): string {
  const t = ctx.tokens;
  const groups = slide.groups.map((group) => {
    // Each group is scaled to its own largest value: groups are not comparable.
    const max = group.max ?? Math.max(...group.bars.map((b) => b.value));
    const rows = group.bars.map(
      (b) => `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; gap:16px; font-size:36px; font-weight:700; white-space:nowrap;">
          <span style="display:flex; align-items:center; gap:14px; color:${seriesColor(b.series, t)};">${b.logo ? logoChip(b.logo, 36, t) : ""}${esc(b.label)}</span><span>${esc(b.display)}</span>
        </div>
        <div style="height:40px; width:${max > 0 ? Math.max(3, Math.min(1, b.value / max) * 100) : 3}%; border-radius:12px; background:${seriesColor(b.series, t)};"></div>
      </div>`
    );
    return `<div style="display:flex; flex-direction:column; gap:22px;">
      <div style="font-size:30px; opacity:0.75;">${esc(group.label)}</div>${rows.join("")}
    </div>`;
  });
  return frame(slide, ctx, `<div style="display:flex; flex-direction:column; gap:${t.gap * 1.6}px;">${groups.join("")}</div>`);
}

export function renderChoices(slide: ChoicesSlide, ctx: TemplateContext): string {
  const t = ctx.tokens;
  const solid = slide.style === "solid";
  const tiles = slide.items.map((item) => {
    const color = seriesColor(item.series, t);
    const ink = solid ? t.colors.background : t.colors.text;
    const accent = solid ? t.colors.background : color;
    return `
    <div style="display:flex; align-items:center; gap:28px; min-height:150px; padding:22px 32px; border-radius:24px; background:${solid ? color : `color-mix(in srgb, ${t.colors.text} 9%, ${t.colors.background})`}; color:${ink};">
      ${item.mark ? `<span style="font-family:${t.fonts.headingStack}; font-size:56px; font-weight:800; color:${accent};">${esc(item.mark)}</span>` : ""}
      ${!item.mark && item.logo ? logoChip(item.logo, 76, t) : ""}
      ${!item.mark && !item.logo && item.icon ? `<span style="color:${accent}; display:flex;">${icon(item.icon, 80)}</span>` : ""}
      <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:6px;">
        <span style="font-size:44px; font-weight:800; color:${item.text ? accent : ink};">${esc(item.title)}</span>
        ${item.text ? `<span style="font-size:31px; line-height:1.3;">${esc(item.text)}</span>` : ""}
      </div>
      ${item.mark && item.logo ? logoChip(item.logo, 68, t) : ""}
      ${item.mark && !item.logo && item.icon ? `<span style="color:${accent}; display:flex;">${icon(item.icon, 72)}</span>` : ""}
    </div>`;
  });
  return frame(slide, ctx, tiles.join(""));
}

/** Columns of stacked discs: a ratio you can see before reading it. */
export function coverFigure(figure: CoverFigure[], t: RenderTokens): string {
  const columns = figure.map((column) => {
    const color = seriesColor(column.series, t);
    // A coin is 32 thick and rests on the one below, so it hides that coin's face.
    const height = 88 + (column.units - 1) * 32;
    const discs = Array.from({ length: column.units }, (_, i) => {
      const y = height - 85 - i * 32; // 85: how far below y a disc and its outline reach
      const side = `M4 ${y + 24}v32c0 14 41 26 92 26s92-12 92-26v-32z`;
      return `<path d="${side}" fill="${color}"/>
        <path d="${side}" fill="${t.colors.background}" opacity="0.35" stroke="${t.colors.background}" stroke-width="4"/>
        <ellipse cx="96" cy="${y + 24}" rx="92" ry="22" fill="${color}"/>
        <ellipse cx="96" cy="${y + 24}" rx="56" ry="12" fill="none" stroke="${t.colors.background}" stroke-width="5" opacity="0.6"/>`;
    });
    return `<div style="display:flex; flex-direction:column; align-items:center; gap:24px;">
      <span style="font-family:${t.fonts.headingStack}; font-size:72px; font-weight:800; color:${color};">${esc(column.label)}</span>
      <svg width="240" height="${height * 1.25}" viewBox="0 0 192 ${height}">${discs.join("")}</svg>
    </div>`;
  });
  return `<div style="display:flex; align-items:flex-end; justify-content:center; gap:120px; margin:${t.gap}px 0;">${columns.join("")}</div>`;
}
