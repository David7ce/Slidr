import type { BarsSlide, ChoicesSlide } from "@/types/carousel";
import { Field, TextInput } from "./form-fields";

/*
 * Editors for the two visual slide types. Every change spreads the existing
 * object, so what has no field here (series colour, icon, logo) is kept.
 */

type Patch = (fields: Record<string, unknown>) => void;

/** Both lists hold two to four entries, as their zod schemas require. */
const MIN = 2;
const MAX = 4;

const replace = <T,>(list: T[], index: number, next: T) => list.map((x, i) => (i === index ? next : x));

export function BarsFields({ draft, patch }: { draft: BarsSlide; patch: Patch }) {
  return (
    <>
      <Field label="Title">
        <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
      </Field>
      {draft.groups.map((group, g) => {
        const set = (next: Partial<typeof group>) =>
          patch({ groups: replace(draft.groups, g, { ...group, ...next }) });
        return (
          <Group key={g} name={`Group ${g + 1}`}>
            <Field label="Heading">
              <TextInput value={group.label} onChange={(v) => set({ label: v })} />
            </Field>
            <Field label="Full bar" hint="Empty: the largest value">
              <TextInput
                value={group.max?.toString() ?? ""}
                onChange={(v) => set({ max: Number(v) > 0 ? Number(v) : undefined })}
              />
            </Field>
            {group.bars.map((bar, b) => {
              const setBar = (next: Partial<typeof bar>) =>
                set({ bars: replace(group.bars, b, { ...bar, ...next }) });
              return (
                <Row
                  key={b}
                  onRemove={group.bars.length > MIN ? () => set({ bars: group.bars.filter((_, i) => i !== b) }) : undefined}
                >
                  <Field label="Label">
                    <TextInput value={bar.label} onChange={(v) => setBar({ label: v })} />
                  </Field>
                  <Field label="Value">
                    <TextInput value={String(bar.value)} onChange={(v) => setBar({ value: Math.max(0, Number(v) || 0) })} />
                  </Field>
                  <Field label="Shown as">
                    <TextInput value={bar.display} onChange={(v) => setBar({ display: v })} />
                  </Field>
                </Row>
              );
            })}
            {group.bars.length < MAX && (
              <AddButton label="Add bar" onClick={() => set({ bars: [...group.bars, { label: "New", value: 1, display: "1" }] })} />
            )}
          </Group>
        );
      })}
      <Field label="Takeaway" hint="Optional">
        <TextInput value={draft.takeaway ?? ""} onChange={(v) => patch({ takeaway: v })} />
      </Field>
      <Field label="Footnote" hint="Sources">
        <TextInput value={draft.footnote ?? ""} onChange={(v) => patch({ footnote: v })} />
      </Field>
    </>
  );
}

export function ChoicesFields({ draft, patch }: { draft: ChoicesSlide; patch: Patch }) {
  return (
    <>
      <Field label="Title">
        <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
      </Field>
      {draft.items.map((item, i) => {
        const set = (next: Partial<typeof item>) =>
          patch({ items: replace(draft.items, i, { ...item, ...next }) });
        return (
          <Row
            key={i}
            onRemove={draft.items.length > MIN ? () => patch({ items: draft.items.filter((_, x) => x !== i) }) : undefined}
          >
            <Field label="Mark" hint="Letter or number">
              <TextInput value={item.mark ?? ""} onChange={(v) => set({ mark: v || undefined })} />
            </Field>
            <Field label="Title">
              <TextInput value={item.title} onChange={(v) => set({ title: v })} />
            </Field>
            <Field label="Text" hint="Optional">
              <TextInput value={item.text ?? ""} onChange={(v) => set({ text: v || undefined })} />
            </Field>
          </Row>
        );
      })}
      {draft.items.length < MAX && (
        <AddButton label="Add choice" onClick={() => patch({ items: [...draft.items, { title: "New" }] })} />
      )}
      <Field label="Takeaway" hint="Optional">
        <TextInput value={draft.takeaway ?? ""} onChange={(v) => patch({ takeaway: v })} />
      </Field>
      <Field label="Footnote" hint="Optional">
        <TextInput value={draft.footnote ?? ""} onChange={(v) => patch({ footnote: v })} />
      </Field>
    </>
  );
}

function Group({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{name}</span>
      {children}
    </div>
  );
}

function Row({ onRemove, children }: { onRemove?: () => void; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} className="text-[11px] text-muted-foreground hover:text-destructive">
          Remove
        </button>
      )}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-xs text-accent underline">
      {label}
    </button>
  );
}
