"use client";

import { useState, useCallback, useRef, use, useMemo } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { CarouselPreview } from "@/components/editor/CarouselPreview";
import { SlideFilmstrip } from "@/components/editor/SlideFilmstrip";
import { CaptionPanel } from "@/components/editor/CaptionPanel";
import { SlideEditor } from "@/components/editor/SlideEditor";
import { EditorToolbar, type Panel } from "@/components/editor/EditorToolbar";
import { SidePanel } from "@/components/editor/SidePanel";
import { CarouselLoading, CarouselNotFound, NoTheme } from "@/components/editor/EditorPlaceholders";
import { useEditorData } from "@/components/editor/useEditorData";
import { FullscreenPreview } from "@/components/editor/FullscreenPreview";
import { ThemeGallery } from "@/components/themes/ThemeGallery";
import { LlmConfigModal } from "@/components/llm/LlmConfigModal";
import type { AspectRatio, SlideBrand, Slide } from "@/types/carousel";
import type { LlmConfig } from "@/lib/llm/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function CarouselEditorPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [chatOpen, setChatOpen] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSafeZones, setShowSafeZones] = useState(false);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showCaptionPanel, setShowCaptionPanel] = useState(false);
  const [showEditorPanel, setShowEditorPanel] = useState(false);
  const [showLlmConfig, setShowLlmConfig] = useState(false);
  // Optimistic slide edits: while the user types in the editor, the preview
  // reflects the draft immediately instead of waiting for the save round-trip.
  const [draftSlide, setDraftSlide] = useState<Slide | null>(null);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({ open: false, title: "", description: "", onConfirm: () => {} });

  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    carousel, setCarousel, notFound, activeSlide, setActiveSlide, brand, theme,
    llmConfig, llmConfigured, fetchCarousel, fetchLlmConfig,
  } = useEditorData(id, isGenerating);

  const handleAspectChange = async (ratio: AspectRatio) => {
    if (!carousel) return;
    const res = await fetch(`/api/carousels/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aspectRatio: ratio }),
    });
    if (res.ok) setCarousel(await res.json());
  };

  const handleThemeChange = async (themeId: string) => {
    if (!carousel) return;
    const res = await fetch(`/api/carousels/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ themeId }),
    });
    if (res.ok) setCarousel(await res.json());
  };

  const handleDeleteSlide = (slideId: string) => {
    if (!carousel) return;
    const slideIndex = carousel.slides.findIndex((s) => s.id === slideId);
    setConfirmState({
      open: true,
      title: `Delete slide ${slideIndex + 1}?`,
      description: "This action cannot be undone.",
      onConfirm: async () => {
        const res = await fetch(`/api/carousels/${id}/slides/${slideId}`, {
          method: "DELETE",
        });
        if (res.ok) await fetchCarousel();
      },
    });
  };

  const handleDeleteCarousel = useCallback(() => {
    if (!carousel) return;
    setConfirmState({
      open: true,
      title: `Delete "${carousel.name}"?`,
      description: "This will permanently delete the carousel and all its slides.",
      onConfirm: async () => {
        const res = await fetch(`/api/carousels/${id}`, { method: "DELETE" });
        if (res.ok) router.push("/");
      },
    });
  }, [carousel, id, router]);

  const handleStreamStart = useCallback(() => setIsGenerating(true), []);
  const handleStreamEnd = useCallback(() => {
    setIsGenerating(false);
    fetchCarousel();
  }, [fetchCarousel]);

  const handleReorderSlides = useCallback(
    async (slideIds: string[]) => {
      await fetch(`/api/carousels/${id}/slides`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slideIds }),
      });
      await fetchCarousel();
    },
    [id, fetchCarousel]
  );

  const handleAddSlideRequest = useCallback(() => {
    setChatOpen(true);
    setTimeout(() => chatInputRef.current?.focus(), 100);
  }, []);

  // Live preview: while the user types, the draft overrides the saved slide in
  // the preview and filmstrip. Cleared when the editor closes or the slide
  // changes, so a stale draft never lingers.
  const handleEditorChange = useCallback((slide: Slide) => {
    setDraftSlide(slide);
  }, []);

  const handleEditorClose = useCallback(() => {
    setShowEditorPanel(false);
    setDraftSlide(null);
  }, []);

  const togglePanel = (panel: Panel) => {
    if (panel === "chat") setChatOpen((v) => !v);
    else if (panel === "themes") setShowThemePanel((v) => !v);
    else if (panel === "caption") setShowCaptionPanel((v) => !v);
    else if (showEditorPanel) handleEditorClose();
    else setShowEditorPanel(true);
  };

  const handleSaveLlmConfig = async (config: LlmConfig) => {
    await fetch("/api/llm-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    await fetchLlmConfig();
  };

  // Hooks must run on every render, so this sits above the early returns below.
  // Overlay the in-progress draft onto the active slide so the preview and
  // filmstrip reflect edits as the user types, before the save round-trip.
  const slides = carousel?.slides;
  const previewSlides = useMemo(() => {
    if (!slides) return [];
    if (!draftSlide) return slides;
    const idx = slides.findIndex((s) => s.id === draftSlide.id);
    if (idx === -1) return slides;
    const next = [...slides];
    next[idx] = draftSlide;
    return next;
  }, [slides, draftSlide]);

  if (notFound) return <CarouselNotFound />;
  if (!carousel) return <CarouselLoading />;

  const brandMark: SlideBrand | undefined = brand
    ? {
        name: brand.authorName || brand.name || undefined,
        logoUrl: brand.logoPath ?? undefined,
      }
    : undefined;

  return (
    <div className="h-full flex flex-col">
      <TopBar
        title={carousel.name}
        showBack
        editable
        onTitleChange={async (name) => {
          const res = await fetch(`/api/carousels/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          });
          if (res.ok) setCarousel(await res.json());
        }}
        onSettingsClick={() => setShowLlmConfig(true)}
      />

      {theme && (
        <FullscreenPreview
          open={showFullscreen}
          onOpenChange={setShowFullscreen}
          slides={carousel.slides}
          theme={theme}
          aspectRatio={carousel.aspectRatio}
          activeIndex={activeSlide}
          onActiveChange={setActiveSlide}
          brand={brandMark}
        />
      )}

      {llmConfig && (
        <LlmConfigModal
          open={showLlmConfig}
          onClose={() => setShowLlmConfig(false)}
          config={llmConfig}
          onSave={handleSaveLlmConfig}
        />
      )}

      <ConfirmDialog
        open={confirmState.open}
        onOpenChange={(open) => setConfirmState((s) => ({ ...s, open }))}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmState.onConfirm}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {chatOpen && (
          <div className="oc-fade w-80 border-r border-border shrink-0 flex flex-col bg-surface">
            <ChatPanel
              carouselId={id}
              llmConfigured={llmConfigured}
              onStreamStart={handleStreamStart}
              onStreamEnd={handleStreamEnd}
              chatInputRef={chatInputRef}
            />
          </div>
        )}

        {showThemePanel && (
          <SidePanel title="Themes" onClose={() => setShowThemePanel(false)}>
            <div className="p-4">
              <ThemeGallery selectedThemeId={carousel.themeId ?? null} onSelect={handleThemeChange} />
            </div>
          </SidePanel>
        )}

        {showCaptionPanel && (
          <SidePanel title="Caption" onClose={() => setShowCaptionPanel(false)}>
            <CaptionPanel carouselId={id} caption={carousel.caption} hashtags={carousel.hashtags} onUpdate={fetchCarousel} />
          </SidePanel>
        )}

        {showEditorPanel &&
          (carousel.slides[activeSlide] ? (
            <div className="oc-fade w-80 border-r border-border shrink-0 flex flex-col bg-surface">
              <SlideEditor
                key={carousel.slides[activeSlide].id}
                carouselId={id}
                slide={carousel.slides[activeSlide]}
                onSaved={fetchCarousel}
                onChange={handleEditorChange}
              />
            </div>
          ) : (
            <div className="oc-fade w-80 border-r border-border shrink-0 flex flex-col bg-surface p-6 text-center justify-center">
              <p className="text-sm text-muted-foreground">
                No slide selected. Add a slide to edit its content.
              </p>
            </div>
          ))}

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <EditorToolbar
            carousel={carousel}
            open={{ chat: chatOpen, themes: showThemePanel, caption: showCaptionPanel, editor: showEditorPanel }}
            onToggle={togglePanel}
            safeZones={showSafeZones}
            onToggleSafeZones={() => setShowSafeZones((v) => !v)}
            onFullscreen={() => setShowFullscreen(true)}
            onDelete={handleDeleteCarousel}
            onAspectChange={handleAspectChange}
            onSlideAdded={fetchCarousel}
          />

          {theme ? (
            <CarouselPreview
              slides={previewSlides}
              theme={theme}
              aspectRatio={carousel.aspectRatio}
              activeIndex={activeSlide}
              onActiveChange={setActiveSlide}
              showSafeZones={showSafeZones}
              brand={brandMark}
            />
          ) : (
            <NoTheme onChoose={() => setShowThemePanel(true)} />
          )}

          {theme && (
            <SlideFilmstrip
              slides={previewSlides}
              theme={theme}
              aspectRatio={carousel.aspectRatio}
              activeIndex={activeSlide}
              onActiveChange={setActiveSlide}
              onDeleteSlide={handleDeleteSlide}
              onAddSlideRequest={handleAddSlideRequest}
              onReorderSlides={handleReorderSlides}
              isGenerating={isGenerating}
              brand={brandMark}
            />
          )}
        </div>
      </div>
    </div>
  );
}
