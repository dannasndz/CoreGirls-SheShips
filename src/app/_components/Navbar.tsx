"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Compass, LogOut, Menu, ShieldCheck, Sparkles, Telescope, UserRound, X } from "lucide-react";
import { button, starPath } from "@/components/ds";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { hidesChrome, isActive } from "@/lib/chrome";
import { Skeleton } from "@/components/ds/skeleton";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-pink";

export function LanguageSwitch({ onDark = false }: { onDark?: boolean }) {
  const { t, locale, setLocale } = useI18n();
  return (
    <div role="group" aria-label={t("site.nav.language")} className={cn("flex shrink-0 rounded-full border p-0.5", onDark ? "border-cream/30" : "border-girly-purple bg-white")}>
      {(["es", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={cn(
            "min-h-8 rounded-full px-3 text-sm font-semibold uppercase transition focus-visible:outline-2 focus-visible:outline-girly-purple",
            onDark
              ? locale === l ? "bg-cream text-dark-purple" : "text-cream hover:bg-cream/10"
              : locale === l ? "bg-strong-purple text-white" : "text-dark-purple hover:bg-lilac-soft"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/** Botón que abre un panel; se cierra con Escape, al salir o al elegir algo. */
function Dropdown({ trigger, label, className, panelClass, children }: {
  trigger: (open: boolean) => ReactNode; label?: string; className?: string; panelClass?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={root} className="relative flex h-16 items-center">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id} aria-label={label} className={className}>{trigger(open)}</button>
      {open && (
        <div id={id} onClick={() => setOpen(false)} className={cn("rise-in absolute top-[calc(100%+8px)] rounded-[20px] border border-line bg-white p-2 text-dark-purple shadow-xl shadow-dark-purple/15", panelClass)}>
          {children}
        </div>
      )}
    </div>
  );
}

const discover = [
  { key: "careers", href: "/explore-careers", Icon: Compass },
  { key: "quiz", href: "/preQuiz", Icon: Sparkles },
  { key: "pioneers", href: "/references", Icon: Telescope },
];

function DiscoverLinks({ pathname, onDark, onPick }: { pathname: string; onDark?: boolean; onPick?: () => void }) {
  const { t } = useI18n();
  return discover.map(({ key, href, Icon }) => (
    <Link key={href} href={href} onClick={onPick} aria-current={isActive(pathname, href) ? "page" : undefined}
      className={cn("flex items-center gap-4 rounded-2xl p-3 transition", ring,
        onDark ? "hover:bg-cream/10 aria-[current=page]:bg-cream/10" : "hover:bg-lilac-soft aria-[current=page]:bg-lilac")}>
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full", onDark ? "bg-strong-purple text-cream" : "bg-lilac text-strong-purple")}><Icon size={20} aria-hidden /></span>
      <span>
        <span className="block font-semibold">{t(`site.nav.${key}`)}</span>
        <span className={cn("block text-sm leading-snug", onDark ? "text-lilac" : "text-ink-soft")}>{t(`site.nav.${key}Text`)}</span>
      </span>
    </Link>
  ));
}

/** Punto de la constelación bajo cada sección; en la actual es la estrella del logo. */
function Marker({ active }: { active: boolean }) {
  return (
    <svg viewBox="-10 -10 20 20" aria-hidden className="absolute bottom-0 left-1/2 h-5 w-5 -translate-x-1/2 translate-y-1/2">
      {active
        ? <path key="on" d={starPath(0, 0, 10)} className="star-grow fill-hot-pink" />
        : <circle r={2.5} className="fill-girly-purple transition group-hover:fill-light-pink" />}
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const { data: session, status } = useSession();
  const { t } = useI18n();

  if (hidesChrome(pathname)) return null;

  const links = (["map", "events", "projects", "community"] as const).map((key) => ({ key, href: `/${key}` }));
  const inDiscover = pathname.startsWith("/quiz") || discover.some((d) => isActive(pathname, d.href));
  const user = session?.user;
  const item = (active: boolean) =>
    cn("group relative flex h-10 items-center gap-1 whitespace-nowrap rounded-md px-3 text-base font-semibold transition xl:px-5", ring, active ? "text-cream" : "text-lilac hover:text-cream");
  const accountItem = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-semibold hover:bg-lilac-soft";

  return (
    <header className="sticky top-0 z-50 border-b border-cream/10 bg-dark-purple text-cream">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/home" onClick={() => setOpen(false)} className={cn("flex shrink-0 items-center gap-2 rounded-md", ring)}>
          <Image src="/logoBlanco.png" alt="" width={44} height={44} priority />
          <span className="font-heading text-lg font-bold lg:max-xl:sr-only">+Mujeres STEM</span>
        </Link>

        <nav aria-label={t("site.nav.main")} className="relative hidden h-16 items-center lg:flex">
          <span aria-hidden className="absolute inset-x-10 bottom-3 h-px bg-girly-purple/50" />
          <Dropdown className={item(inDiscover)} panelClass="left-0 w-[340px]"
            trigger={(isOpen) => <>{t("site.nav.discover")} <ChevronDown size={16} aria-hidden className={cn("transition", isOpen && "rotate-180")} /><Marker active={inDiscover} /></>}>
            <DiscoverLinks pathname={pathname} />
          </Dropdown>
          {links.map(({ key, href }) => {
            const active = isActive(pathname, href);
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={item(active)}>{t(`site.nav.${key}`)}<Marker active={active} /></Link>;
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block"><LanguageSwitch onDark /></div>
          {user ? (
            <Dropdown label={t("site.nav.accountMenu")} className={cn("rounded-full ring-2 ring-light-pink ring-offset-2 ring-offset-dark-purple", ring)} panelClass="right-0 w-60"
              trigger={() => <UserAvatar user={{ id: user.id, username: user.name }} size={36} linked={false} />}>
              <p className="truncate px-3 py-2 text-sm text-ink-soft">{user.name}</p>
              <Link href="/profile" className={accountItem}><UserRound size={18} className="text-strong-purple" aria-hidden /> {t("site.nav.account")}</Link>
              {user.isAdmin && <Link href="/admin/accounts" className={accountItem}><ShieldCheck size={18} className="text-strong-purple" aria-hidden /> {t("site.nav.admin")}</Link>}
              <button onClick={() => signOut({ callbackUrl: "/home" })} className={accountItem}><LogOut size={18} className="text-strong-purple" aria-hidden /> {t("site.nav.logout")}</button>
            </Dropdown>
          ) : status === "unauthenticated" ? (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href="/login" className={cn("inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 font-semibold hover:bg-cream/10", ring)}>{t("site.nav.login")}</Link>
              <Link href="/register" className={cn("inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-cream px-5 font-semibold text-dark-purple transition hover:bg-lilac", ring)}>{t("site.nav.signup")}</Link>
            </div>
          ) : <Skeleton className="h-9 w-9 rounded-full bg-cream/20" />}
          <button className={cn("-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-cream/10 lg:hidden", ring)}
            onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t("site.nav.close") : t("site.nav.menu")}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Las demás secciones ya están en la barra inferior. */}
      {open && (
        <div id="mobile-menu" className="rise-in max-h-[calc(100dvh-8rem)] overflow-y-auto border-t border-cream/10 px-3 pb-6 pt-3 lg:hidden">
          <nav aria-label={t("site.nav.discover")}><DiscoverLinks pathname={pathname} onDark onPick={() => setOpen(false)} /></nav>
          {status === "unauthenticated" && (
            <div className="mt-4 grid grid-cols-2 gap-3 px-1">
              <Link href="/login" onClick={() => setOpen(false)} className={button("onDark")}>{t("site.nav.login")}</Link>
              <Link href="/register" onClick={() => setOpen(false)} className={button("highlight")}>{t("site.nav.signup")}</Link>
            </div>
          )}
          <div className="mt-5 flex px-1 sm:hidden"><LanguageSwitch onDark /></div>
        </div>
      )}
    </header>
  );
}
