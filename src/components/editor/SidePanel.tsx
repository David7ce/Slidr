import { Button } from "@/components/ui/button";

/** A column beside the preview, with a title and a close button. */
export function SidePanel({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="oc-fade w-72 border-r border-border shrink-0 flex flex-col bg-surface overflow-y-auto">
      <div className="flex items-center justify-between p-4 pb-0">
        <span className="text-sm font-semibold">{title}</span>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}>
          ×
        </Button>
      </div>
      {children}
    </div>
  );
}
