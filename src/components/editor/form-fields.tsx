/** Split textarea input into trimmed, non-empty lines. */
export function lines(value: string, max: number): string[] {
  return value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max);
}

/** Parse "value | label" rows into stat objects. */
export function pairs(value: string, max: number): { value: string; label: string }[] {
  return lines(value, max)
    .map((row) => {
      const [v = "", l = ""] = row.split("|").map((s) => s.trim());
      return { value: v, label: l };
    })
    .filter((p) => p.value && p.label);
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {hint && <span className="text-[11px] text-muted-foreground/70 ml-1.5">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function TextInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-8 rounded-md border border-border bg-surface px-2 text-xs outline-none focus:border-accent"
    />
  );
}

export function TextArea({
  value,
  onChange,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className="w-full rounded-md border border-border bg-surface px-2 py-1.5 text-xs outline-none focus:border-accent resize-y"
    />
  );
}
