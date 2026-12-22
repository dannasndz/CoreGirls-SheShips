"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LanguageSwitch } from "@/app/_components/Navbar";
import { button, starPath } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STEPS = ["type", "general", "uabc", "document"];

/** Vuelve a la página anterior; si se entró directo por el enlace, al inicio. */
export function useGoBack() {
  const router = useRouter();
  return () => (window.history.length > 1 ? router.back() : router.push("/home"));
}

export function AuthShell({ step, onBack, children }: { step?: number; onBack?: () => void; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <main className="grid min-h-screen grid-rows-[auto_1fr] bg-cream lg:grid-rows-none lg:grid-cols-[minmax(360px,1fr)_2fr]">
      <aside className="flex flex-col justify-between bg-dark-purple px-5 py-5 text-cream lg:px-14 lg:py-14">
        <div className="flex items-center justify-between">
          <Link href="/home"><Image src="/logoBlanco.png" alt="+Mujeres STEM" width={88} height={88} className="h-14 w-14 lg:h-22 lg:w-22" priority /></Link>
          {step !== undefined && <p className="text-sm font-semibold text-light-pink lg:hidden">{t(`site.auth.steps.${STEPS[step]}`)}</p>}
          <div className="lg:hidden"><LanguageSwitch /></div>
        </div>
        <div className="hidden lg:block">
          <p className="font-heading text-4xl font-bold leading-tight">{t("site.auth.join")}</p>
          {step !== undefined && (
            <ol className="mt-8">
              {STEPS.map((s, i) => (
                <li key={s} aria-current={i === step ? "step" : undefined} className="flex gap-5">
                  <span className="flex w-10 flex-col items-center" aria-hidden>
                    <svg viewBox="-20 -20 40 40" className="h-10 w-10">
                      <path d={starPath(0, 0, i === step ? 19 : 12)} strokeWidth={1.5} className={cn("stroke-light-pink", i <= step ? "fill-light-pink" : "fill-dark-purple")} />
                    </svg>
                    {i < STEPS.length - 1 && <span className={cn("h-7 w-0.5", i < step ? "bg-light-pink" : "bg-light-pink/35")} />}
                  </span>
                  <span className={cn("pt-2", i === step ? "font-bold" : "text-lilac")}>{t(`site.auth.steps.${s}`)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <p className="hidden max-w-xs text-sm text-lilac lg:block">{t("site.auth.tagline")}</p>
      </aside>
      <div className="flex flex-col px-4 py-8 sm:px-8 lg:px-14 lg:py-10">
        <div className="flex items-center justify-between">
          {onBack ? (
            <button type="button" onClick={onBack} className={button("ghost", "-ml-3 mb-3 px-3 lg:mb-0")}><ArrowLeft size={20} aria-hidden /> {t("site.common.back")}</button>
          ) : <span />}
          <div className="hidden lg:block"><LanguageSwitch /></div>
        </div>
        <div className="mx-auto w-full max-w-[640px] lg:my-auto">{children}</div>
      </div>
    </main>
  );
}

export function AuthTitle({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <header className="mb-7">
      {eyebrow && <p className="mb-1 text-sm font-semibold text-strong-purple">{eyebrow}</p>}
      <h1 className="text-3xl font-bold text-dark-purple sm:text-4xl">{title}</h1>
      {text && <p className="mt-2 text-lg text-ink-soft">{text}</p>}
    </header>
  );
}
