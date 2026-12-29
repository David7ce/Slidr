import type { Slide } from "@/types/carousel";
import { BarsFields, ChoicesFields } from "./ChartFields";
import { Field, TextArea, TextInput, lines, pairs } from "./form-fields";

/** Replace one content field, preserving the rest of the draft. */
type SetDraft = (updater: (draft: Slide) => Slide) => void;

export function SlideFields({ draft, setDraft }: { draft: Slide; setDraft: SetDraft }) {
  const patch = (fields: Record<string, unknown>) =>
    setDraft((d) => ({ ...d, ...fields }) as Slide);

  switch (draft.type) {
    case "cover":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Subtitle" hint="Optional">
            <TextInput value={draft.subtitle ?? ""} onChange={(v) => patch({ subtitle: v })} />
          </Field>
          <Field label="Eyebrow" hint="Short uppercase label">
            <TextInput value={draft.eyebrow ?? ""} onChange={(v) => patch({ eyebrow: v })} />
          </Field>
        </>
      );

    case "text":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Body" hint="Optional">
            <TextArea value={draft.body ?? ""} onChange={(v) => patch({ body: v })} rows={4} />
          </Field>
          <Field label="Bullets" hint="One per line, max 6">
            <TextArea
              value={(draft.bullets ?? []).join("\n")}
              onChange={(v) => patch({ bullets: lines(v, 6) })}
            />
          </Field>
        </>
      );

    case "comparison":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          {(["left", "right"] as const).map((side) => (
            <div key={side} className="space-y-2 rounded-lg border border-border p-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {side}
              </span>
              <Field label="Heading">
                <TextInput
                  value={draft[side].title}
                  onChange={(v) => patch({ [side]: { ...draft[side], title: v } })}
                />
              </Field>
              <Field label="Items" hint="One per line, max 6">
                <TextArea
                  value={draft[side].items.join("\n")}
                  onChange={(v) => patch({ [side]: { ...draft[side], items: lines(v, 6) } })}
                />
              </Field>
            </div>
          ))}
        </>
      );

    case "statistic":
      return (
        <>
          <Field label="Title" hint="Optional">
            <TextInput value={draft.title ?? ""} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Stats" hint="One per line as: value | label">
            <TextArea
              value={draft.stats.map((s) => `${s.value} | ${s.label}`).join("\n")}
              onChange={(v) => patch({ stats: pairs(v, 4) })}
            />
          </Field>
        </>
      );

    case "timeline":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Events" hint="One per line as: marker | title | description">
            <TextArea
              rows={5}
              value={draft.events
                .map((e) => [e.label, e.title, e.description].filter(Boolean).join(" | "))
                .join("\n")}
              onChange={(v) =>
                patch({
                  events: lines(v, 6)
                    .map((row) => {
                      const [label = "", title = "", description = ""] = row
                        .split("|")
                        .map((s) => s.trim());
                      return { label, title, description: description || undefined };
                    })
                    .filter((e) => e.label && e.title),
                })
              }
            />
          </Field>
        </>
      );

    case "process":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Steps" hint="One per line as: title | description">
            <TextArea
              rows={5}
              value={draft.steps
                .map((s) => [s.title, s.description].filter(Boolean).join(" | "))
                .join("\n")}
              onChange={(v) =>
                patch({
                  steps: lines(v, 6)
                    .map((row) => {
                      const [title = "", description = ""] = row.split("|").map((s) => s.trim());
                      return { title, description: description || undefined };
                    })
                    .filter((s) => s.title),
                })
              }
            />
          </Field>
        </>
      );

    case "diagram":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Center" hint="The central concept">
            <TextInput value={draft.center} onChange={(v) => patch({ center: v })} />
          </Field>
          <Field label="Nodes" hint="One per line as: label | description">
            <TextArea
              rows={5}
              value={draft.nodes
                .map((n) => [n.label, n.description].filter(Boolean).join(" | "))
                .join("\n")}
              onChange={(v) =>
                patch({
                  nodes: lines(v, 6)
                    .map((row) => {
                      const [label = "", description = ""] = row.split("|").map((s) => s.trim());
                      return { label, description: description || undefined };
                    })
                    .filter((n) => n.label),
                })
              }
            />
          </Field>
        </>
      );

    case "quote":
      return (
        <>
          <Field label="Quote">
            <TextArea value={draft.quote} onChange={(v) => patch({ quote: v })} rows={5} />
          </Field>
          <Field label="Attribution" hint="Optional">
            <TextInput
              value={draft.attribution ?? ""}
              onChange={(v) => patch({ attribution: v })}
            />
          </Field>
        </>
      );

    case "bars":
      return <BarsFields draft={draft} patch={patch} />;

    case "choices":
      return <ChoicesFields draft={draft} patch={patch} />;

    case "conclusion":
      return (
        <>
          <Field label="Title">
            <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Body" hint="Optional">
            <TextArea value={draft.body ?? ""} onChange={(v) => patch({ body: v })} rows={3} />
          </Field>
          <Field label="Call to action" hint="Optional">
            <TextInput value={draft.cta ?? ""} onChange={(v) => patch({ cta: v })} />
          </Field>
        </>
      );
  }
}
