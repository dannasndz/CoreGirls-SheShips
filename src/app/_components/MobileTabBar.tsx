"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, FolderKanban, Home, MapPin, MessageCircle } from "lucide-react";
import { hidesChrome, isActive } from "@/lib/chrome";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const tabs = [
  { key: "home", href: "/home", Icon: Home },
  { key: "map", href: "/map", Icon: MapPin },
  { key: "events", href: "/events", Icon: CalendarDays },
  { key: "projects", href: "/projects", Icon: FolderKanban },
  { key: "community", href: "/community", Icon: MessageCircle },
];

export default function MobileTabBar() {
  const pathname = usePathname();
  const { t } = useI18n();
  if (hidesChrome(pathname)) return null;

  return (
    <>
      <div className="h-16 bg-dark-purple lg:hidden" aria-hidden />
      <nav
        aria-label={t("site.nav.main")}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {tabs.map(({ key, href, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn("flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold", active ? "text-strong-purple" : "text-ink-soft")}
            >
              <span className={cn("rounded-full px-4 py-0.5", active && "bg-lilac")}><Icon size={22} aria-hidden /></span>
              {t(`site.nav.${key}`)}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
