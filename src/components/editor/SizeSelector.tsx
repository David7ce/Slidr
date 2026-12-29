"use client";

import type { AspectRatio, Platform } from "@/types/carousel";
import { DIMENSIONS, ASPECT_RATIOS_BY_PLATFORM } from "@/types/carousel";

interface SizeSelectorProps {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
}

const PLATFORMS: Record<Platform, string> = { instagram: "Instagram", linkedin: "LinkedIn", tiktok: "TikTok" };

/** One line, so it fits the editor's toolbar. */
export function SizeSelector({ value, onChange }: SizeSelectorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as AspectRatio)}
      aria-label="Size"
      className="h-8 shrink-0 rounded-md border border-border bg-surface px-2 text-xs outline-none focus:border-accent"
    >
      {(Object.keys(PLATFORMS) as Platform[]).map((platform) => (
        <optgroup key={platform} label={PLATFORMS[platform]}>
          {ASPECT_RATIOS_BY_PLATFORM[platform].map((ratio) => {
            const { label, width, height, recommended } = DIMENSIONS[ratio];
            return (
              <option key={ratio} value={ratio}>
                {label} · {width}×{height}
                {recommended ? " ★" : ""}
              </option>
            );
          })}
        </optgroup>
      ))}
    </select>
  );
}
