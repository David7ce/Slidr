"use client";

import { Grid3X3, Maximize2, MessageSquare, Palette, Pencil, Settings, Trash2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddSlideDialog } from "./AddSlideDialog";
import { ExportButton } from "./ExportButton";
import { SizeSelector } from "./SizeSelector";
import type { AspectRatio, Carousel } from "@/types/carousel";

export type Panel = "chat" | "themes" | "caption" | "editor";

interface EditorToolbarProps {
  carousel: Carousel;
  open: Record<Panel, boolean>;
  onToggle: (panel: Panel) => void;
  safeZones: boolean;
  onToggleSafeZones: () => void;
  onFullscreen: () => void;
  onDelete: () => void;
  onAspectChange: (ratio: AspectRatio) => void;
  onSlideAdded: () => void;
}

const PANELS: { panel: Panel; label: string; title: string; Icon: LucideIcon }[] = [
  { panel: "chat", label: "Toggle chat", title: "AI assistant", Icon: MessageSquare },
  { panel: "themes", label: "Themes", title: "Theme gallery", Icon: Palette },
  { panel: "caption", label: "Caption", title: "Caption & hashtags", Icon: Settings },
  { panel: "editor", label: "Edit slide", title: "Edit slide content", Icon: Pencil },
];

export function EditorToolbar(props: EditorToolbarProps) {
  const { carousel, open, safeZones } = props;
  const toggle = (on: boolean) => ({
    variant: on ? ("outline" as const) : ("ghost" as const),
    size: "sm" as const,
    className: on ? "border-accent text-accent" : "text-muted-foreground",
  });

  return (
    <div className="h-11 border-b border-border bg-surface flex items-center px-4 gap-2 shrink-0 overflow-x-auto">
      <SizeSelector value={carousel.aspectRatio} onChange={props.onAspectChange} />
      <div className="flex-1" />
      {PANELS.map(({ panel, label, title, Icon }) => (
        <Button key={panel} {...toggle(open[panel])} onClick={() => props.onToggle(panel)} aria-label={label} title={title}>
          <Icon className="h-3.5 w-3.5" />
        </Button>
      ))}
      <AddSlideDialog carouselId={carousel.id} onAdded={props.onSlideAdded} />
      <Button {...toggle(false)} onClick={props.onFullscreen} aria-label="Fullscreen preview" title="Fullscreen preview">
        <Maximize2 className="h-3.5 w-3.5" />
      </Button>
      <Button {...toggle(safeZones)} onClick={props.onToggleSafeZones} aria-label="Toggle safe zones" title="Safe zones">
        <Grid3X3 className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={props.onDelete}
        className="text-muted-foreground hover:text-destructive"
        aria-label="Delete carousel"
        title="Delete carousel"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
      <ExportButton carouselId={carousel.id} slideCount={carousel.slides.length} />
    </div>
  );
}
