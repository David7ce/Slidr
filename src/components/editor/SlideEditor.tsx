"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Save, Loader2, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Slide } from "@/types/carousel";
import { SlideFields } from "./SlideFields";

interface SlideEditorProps {
  carouselId: string;
  slide: Slide;
  onSaved: () => void;
  /** Fired on every draft change so the parent can preview edits live. */
  onChange?: (slide: Slide) => void;
}

/**
 * Structured content editor for a single slide.
 *
 * Edits the slide's *content*, never its markup. Fields are driven by the
 * slide's type, so a comparison slide shows two columns and a statistic slide
 * shows a value/label list. The API validates the payload with the same zod
 * schema the AI's tool calls go through.
 */
export function SlideEditor({ carouselId, slide, onSaved, onChange }: SlideEditorProps) {
  const [draft, setDraft] = useState<Slide>(slide);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset the draft when the caller switches slides. Adjusting state during
  // render (rather than in an effect) avoids a cascading re-render, and is the
  // pattern React recommends for deriving from new props.
  const [syncedFrom, setSyncedFrom] = useState(slide);
  if (slide !== syncedFrom) {
    setSyncedFrom(slide);
    setDraft(slide);
    setError(null);
    setSaved(false);
  }

  const dirty = JSON.stringify(draft) !== JSON.stringify(slide);

  // Push every draft change up to the parent for live preview. Skipped on the
  // first render (when draft === slide) so opening the editor doesn't fire a
  // spurious update.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    onChange?.(draft);
  }, [draft, onChange]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/carousels/${carouselId}/slides/${slide.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error || "Could not save");
      }

      setSaved(true);
      onSaved();
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }, [carouselId, draft, slide.id, onSaved]);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Edit slide</h2>
          <p className="text-xs text-muted-foreground truncate capitalize">
            {slide.type} · slide {slide.order + 1}
          </p>
        </div>
        <Button
          size="sm"
          variant={dirty ? "accent" : "ghost"}
          onClick={handleSave}
          disabled={!dirty || saving}
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : saved ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <SlideFields draft={draft} setDraft={setDraft} />

        {error && (
          <div className="flex items-start gap-2 text-destructive text-xs bg-destructive/10 rounded-lg p-3">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
