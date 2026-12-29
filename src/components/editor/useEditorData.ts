"use client";

import { useCallback, useEffect, useState } from "react";
import type { Carousel } from "@/types/carousel";
import type { LlmConfig } from "@/lib/llm/types";
import type { Theme } from "@/types/theme";
import type { BrandConfig } from "@/types/brand";

/** Everything the editor page reads from the API, and the slide in view. */
export function useEditorData(id: string, isGenerating: boolean) {
  const [carousel, setCarousel] = useState<Carousel | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [llmConfigured, setLlmConfigured] = useState(true);
  const [llmConfig, setLlmConfig] = useState<LlmConfig | null>(null);
  const [brand, setBrand] = useState<BrandConfig | null>(null);

  const fetchCarousel = useCallback(async () => {
    try {
      const res = await fetch(`/api/carousels/${id}`);
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (res.ok) {
        const data: Carousel = await res.json();
        setCarousel((prev) => {
          if (prev && data.slides.length > prev.slides.length) {
            setActiveSlide(data.slides.length - 1);
          } else {
            setActiveSlide((prevIdx) =>
              data.slides.length === 0 ? 0 : Math.min(prevIdx, data.slides.length - 1)
            );
          }
          return data;
        });
      }
    } catch {
      // ignore network errors
    }
  }, [id]);

  const fetchLlmConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/llm-config");
      const data = await res.json();
      setLlmConfig(data.config);
      setLlmConfigured(data.configured);
    } catch {
      // ignore
    }
  }, []);

  const fetchBrand = useCallback(async () => {
    try {
      const res = await fetch("/api/brand");
      if (res.ok) setBrand(await res.json());
    } catch {
      // ignore
    }
  }, []);

  // Initial data load. State is set after `await`, so this cannot cascade
  // synchronously; the rule cannot see through the async boundary.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchCarousel();
    void fetchLlmConfig();
    void fetchBrand();
  }, [fetchCarousel, fetchLlmConfig, fetchBrand]);

  // Load the theme list once, then derive the active theme during render.
  // Fetching per themeId change would also mean setting state inside an effect.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/themes")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setThemes((data.themes as Theme[]) ?? []);
      })
      .catch(() => {
        if (!cancelled) setThemes([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Poll for carousel updates while the AI is generating slides.
  useEffect(() => {
    if (!isGenerating) return;
    const interval = setInterval(fetchCarousel, 500);
    return () => clearInterval(interval);
  }, [isGenerating, fetchCarousel]);

  return {
    carousel, setCarousel, notFound, activeSlide, setActiveSlide, brand,
    theme: themes.find((t) => t.id === carousel?.themeId) ?? null,
    llmConfig, llmConfigured, fetchCarousel, fetchLlmConfig,
  };
}
