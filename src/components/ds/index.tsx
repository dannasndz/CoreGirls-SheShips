import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-girly-purple focus-visible:ring-offset-2";

const buttonVariants = {
  primary: "bg-strong-purple text-white hover:bg-purple-hover",
  secondary: "border-2 border-strong-purple text-strong-purple bg-white hover:bg-lilac-soft",
  highlight: "bg-linear-to-r from-cute-orange via-hot-pink to-girly-purple text-dark-purple hover:brightness-110",
  onDark: "border-2 border-cream text-cream hover:bg-cream/10",
  ghost: "text-strong-purple hover:bg-lilac-soft",
  danger: "border-2 border-danger text-danger bg-white hover:bg-danger/5",
};

export function button(variant: keyof typeof buttonVariants = "primary", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
    focus, buttonVariants[variant], className
  );
}

export function chip(active: boolean, className?: string) {
  return cn(
    "inline-flex min-h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition",
    focus,
    active ? "border-strong-purple bg-strong-purple text-white" : "border-line bg-white text-strong-purple hover:border-girly-purple",
    className
  );
}

export const inputClass =
  "w-full min-h-12 rounded-xl border border-line bg-white px-4 py-2.5 text-base text-dark-purple placeholder:text-ink-soft/70 focus:outline-none focus:ring-2 focus:ring-girly-purple aria-invalid:border-danger";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[20px] border border-line bg-white p-5 sm:p-6", className)}>{children}</div>;
}

export function Tag({ children, tone = "lilac", large }: { children: ReactNode; tone?: "lilac" | "ok" | "danger" | "neutral"; large?: boolean }) {
  const tones = {
    lilac: "bg-lilac text-strong-purple",
    ok: "border border-ok bg-white text-ok",
    danger: "border border-danger bg-white text-danger",
    neutral: "bg-line text-dark-purple",
  };
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full font-semibold", large ? "px-4 py-1.5 text-sm" : "px-2.5 py-0.5 text-xs", tones[tone])}>
      {children}
    </span>
  );
}

export function Field({
  id, label, hint, error, children,
}: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-dark-purple">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-msg`} role="alert" className="mt-1 text-sm text-danger">{error}</p>
      ) : hint ? (
        <p id={`${id}-msg`} className="mt-1 text-sm text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

export function Notice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[20px] border border-line bg-white px-6 py-12 text-center text-ink-soft">
      <p>{children}</p>
      {action}
    </div>
  );
}

/** Estrella de cuatro puntas del logo. */
export function starPath(x: number, y: number, r: number) {
  const k = r * 0.16;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
}
