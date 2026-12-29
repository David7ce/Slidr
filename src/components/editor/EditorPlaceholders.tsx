import Link from "next/link";
import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";

/** The screens the editor shows when it has nothing to draw. */

export function CarouselNotFound() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4">
      <p className="text-lg font-semibold">Carousel not found</p>
      <p className="text-sm text-muted-foreground">This carousel may have been deleted.</p>
      <Link href="/" className="text-sm text-accent underline">
        Back to dashboard
      </Link>
    </div>
  );
}

export function CarouselLoading() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="h-8 w-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export function NoTheme({ onChoose }: { onChoose: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-muted">
      <div className="text-center text-muted-foreground p-8 max-w-xs">
        <Palette className="h-8 w-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm font-medium">No theme selected</p>
        <p className="text-xs mt-1">Pick a theme so slides can be rendered. The AI can also choose one for you.</p>
        <Button variant="accent" size="sm" className="mt-4" onClick={onChoose}>
          Choose a theme
        </Button>
      </div>
    </div>
  );
}
