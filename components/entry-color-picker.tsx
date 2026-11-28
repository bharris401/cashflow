"use client";

import { useId } from "react";
import { entryColors, entryColorLabels, type EntryColor } from "@/lib/entry-colors";

export function EntryColorPicker({ value, onChange, name, form }: {
  value?: EntryColor;
  onChange?: (color: EntryColor) => void;
  name?: string;
  form?: string;
}) {
  const groupId = useId();
  return <fieldset className="fieldset">
    <legend className="fieldset-legend">Background color</legend>
    <div className="flex flex-wrap gap-2">
      {entryColors.map((color) => <label key={color} title={entryColorLabels[color]} className="cursor-pointer">
        <input type="radio" className="peer sr-only" name={name ?? groupId} form={form}
          value={color} {...(onChange ? { checked: (value ?? "none") === color, onChange: () => onChange(color) } : { defaultChecked: (value ?? "none") === color })} />
        <span data-entry-color={color} className="entry-color-swatch flex h-9 min-w-9 items-center justify-center rounded-md border border-ui-border px-2 text-xs text-ui-text peer-checked:ring-2 peer-checked:ring-ui-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ui-accent">
          {entryColorLabels[color]}
        </span>
      </label>)}
    </div>
  </fieldset>;
}
