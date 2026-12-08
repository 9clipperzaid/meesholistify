'use client';

interface Option<T extends string> {
  value: T;
  label: string;
}

/** Native radio inputs styled as pills: arrow keys, Tab and screen readers work out of the box. */
export function PillGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  hint,
}: {
  legend: string;
  name: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span className="inline-flex select-none items-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium transition hover:border-black/25 peer-checked:border-accent peer-checked:bg-accent peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 dark:border-white/15 dark:bg-neutral-800 dark:hover:border-white/30 dark:peer-checked:border-accent dark:peer-checked:bg-accent dark:peer-focus-visible:ring-offset-neutral-900">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>}
    </fieldset>
  );
}
