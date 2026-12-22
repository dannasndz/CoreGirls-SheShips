"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface TagInputProps {
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}

export default function TagInput({ id, values, onChange, placeholder }: TagInputProps) {
  const { t } = useI18n();
  const [input, setInput] = useState("");

  const add = () => {
    const fresh = input.split(",").map((v) => v.trim()).filter(Boolean);
    if (fresh.length) onChange([...new Set([...values, ...fresh])]);
    setInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !input && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  return (
    <div className="flex min-h-12 w-full flex-wrap items-center gap-2 rounded-xl border border-line bg-white px-2 py-1.5 focus-within:ring-2 focus-within:ring-girly-purple">
      {values.map((tag) => (
        <span key={tag} className="inline-flex max-w-full items-center rounded-full bg-lilac pl-3 text-sm font-semibold text-strong-purple">
          <span className="min-w-0 break-words">{tag}</span>
          <button
            type="button" onClick={() => onChange(values.filter((v) => v !== tag))} aria-label={t("site.profile.edit.removeTag", { name: tag })}
            className="ml-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-girly-purple"
          ><X size={14} aria-hidden /></button>
        </span>
      ))}
      <input
        id={id} type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} onBlur={add} placeholder={placeholder}
        className="h-9 min-w-32 flex-1 bg-transparent px-2 text-base text-dark-purple placeholder:text-ink-soft/70 focus:outline-none"
      />
      {input.trim() && (
        <button type="button" onClick={add} className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-semibold text-strong-purple hover:bg-lilac-soft"><Plus size={16} aria-hidden /> {t("profile.add")}</button>
      )}
    </div>
  );
}
