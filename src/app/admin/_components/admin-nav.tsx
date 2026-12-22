"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, MapPin, ShieldCheck } from "lucide-react";
import { isActive } from "@/lib/chrome";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AdminNav() {
  const { t } = useI18n();
  const pathname = usePathname();
  const links = [
    { href: "/admin/accounts", label: t("site.admin.accounts"), Icon: ShieldCheck },
    { href: "/admin/referentes", label: t("site.admin.referentes"), Icon: MapPin },
    { href: "/home", label: t("site.admin.back"), Icon: ArrowLeft },
  ];
  return (
    <aside className="bg-dark-purple px-5 py-5 text-cream lg:sticky lg:top-0 lg:h-screen lg:py-8">
      <div className="flex items-center gap-3 lg:flex-col lg:items-start">
        <Image src="/logoBlanco.png" alt="" width={64} height={64} className="h-10 w-10 lg:h-16 lg:w-16" />
        <p className="font-heading text-xl font-bold">{t("site.admin.title")}</p>
      </div>
      <nav className="mt-4 flex gap-1 overflow-x-auto lg:mt-6 lg:flex-col">
        {links.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={isActive(pathname, href) ? "page" : undefined}
            className={cn("flex min-h-12 shrink-0 items-center gap-3 rounded-xl px-4 font-semibold transition", isActive(pathname, href) ? "bg-strong-purple" : "hover:bg-cream/10")}>
            <Icon size={20} aria-hidden /> {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
