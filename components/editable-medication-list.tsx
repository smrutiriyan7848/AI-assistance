"use client";

import { Plus, Trash2 } from "lucide-react";
import type { PrescriptionItem } from "@/lib/types/consultation";

interface EditableMedicationListProps {
  title: string;
  values: PrescriptionItem[];
  onChange: (values: PrescriptionItem[]) => void;
  readOnly?: boolean;
}

function createEmptyMedication(prefix: string): PrescriptionItem {
  return {
    id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: "",
    dosage: "",
    timing: "",
  };
}

export function EditableMedicationList({
  title,
  values,
  onChange,
  readOnly = false,
}: EditableMedicationListProps) {
  function updateItem(index: number, key: keyof PrescriptionItem, value: string) {
    const next = [...values];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  }

  function removeItem(index: number) {
    onChange(values.filter((_, itemIndex) => itemIndex !== index));
  }

  function addItem() {
    onChange([...values, createEmptyMedication(title.toLowerCase().replace(/\s+/g, "-"))]);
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
            onClick={addItem}
            className="flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-[#ff6b00] dark:text-orange-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        )}
      </div>

      <div className="space-y-3">
        {values.length === 0 && (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white/60 px-4 py-3 text-sm text-gray-500 dark:border-white/10 dark:bg-black/10">
            No medications added.
          </div>
        )}

        {values.map((item, index) => (
          <div
            key={item.id}
            className="grid gap-3 rounded-2xl border border-black/10 bg-white/80 p-4 md:grid-cols-[1.2fr_0.8fr_0.8fr_auto] dark:border-white/10 dark:bg-black/20"
          >
            <input
              value={item.name}
              onChange={(event) => updateItem(index, "name", event.target.value)}
              placeholder="Medication name"
              disabled={readOnly}
              className="bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
            />
            <input
              value={item.dosage}
              onChange={(event) => updateItem(index, "dosage", event.target.value)}
              placeholder="Dosage"
              disabled={readOnly}
              className="bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
            />
            <input
              value={item.timing}
              onChange={(event) => updateItem(index, "timing", event.target.value)}
              placeholder="Timing"
              disabled={readOnly}
              className="bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
            />
            {!readOnly && (
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="justify-self-end rounded-full p-2 text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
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

