"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { LanguageSwitch } from "@/app/_components/Navbar";
import { useI18n } from "@/lib/i18n";

export function QuizShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <main className="flex min-h-dvh flex-col bg-dark-purple px-4 text-cream sm:px-8">
      <header className="mx-auto flex h-16 w-full max-w-6xl shrink-0 items-center justify-between">
        <Link href="/home" aria-label="+Mujeres STEM"><Image src="/logoBlanco.png" alt="" width={44} height={44} priority /></Link>
        <div className="flex items-center gap-2">
          <LanguageSwitch onDark />
          <Link href="/home" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold hover:bg-cream/10"><X size={18} aria-hidden /> {t("site.quiz.exit")}</Link>
        </div>
      </header>
      {children}
    </main>
  );
}
