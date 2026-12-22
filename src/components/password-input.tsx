"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { inputClass } from "@/components/ds";
import { useI18n } from "@/lib/i18n";

export function PasswordInput(props: Omit<ComponentProps<"input">, "type" | "className">) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${inputClass} pr-12`} />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? t("site.auth.hide") : t("site.auth.show")}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-xl text-strong-purple focus-visible:ring-2 focus-visible:ring-girly-purple focus-visible:outline-none">
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}
