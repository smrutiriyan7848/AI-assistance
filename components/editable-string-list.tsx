"use client";

import { Plus, Trash2 } from "lucide-react";

interface EditableStringListProps {
  title: string;
  values: string[];
  placeholder: string;
  onChange: (values: string[]) => void;
  readOnly?: boolean;
}

export function EditableStringList({
  title,
  values,
  placeholder,
  onChange,
  readOnly = false,
}: EditableStringListProps) {
  function updateValue(index: number, nextValue: string) {
    const next = [...values];
    next[index] = nextValue;
    onChange(next);
  }

  function removeValue(index: number) {
    onChange(values.filter((_, itemIndex) => itemIndex !== index));
  }

  function addValue() {
    onChange([...values, ""]);
  }

  return (
    <section className="rounded-[24px] border border-black/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-gray-600 dark:text-gray-300">
          {title}
        </h3>
        {!readOnly && (
          <button
            type="button"
            onClick={addValue}
            className="flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-[#ff6b00] dark:text-orange-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        )}
      </div>

      <div className="space-y-2">
        {values.length === 0 && (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white/60 px-4 py-3 text-sm text-gray-500 dark:border-white/10 dark:bg-black/10">
            No items yet.
          </div>
        )}

        {values.map((value, index) => (
          <div
            key={`${title}-${index}`}
            className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white/80 px-3 py-3 dark:border-white/10 dark:bg-black/20"
          >
            <input
              value={value}
              onChange={(event) => updateValue(index, event.target.value)}
              placeholder={placeholder}
              disabled={readOnly}
              className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
            />
            {!readOnly && (
              <button
                type="button"
                onClick={() => removeValue(index)}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

