"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { hidesChrome } from "@/lib/chrome";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  if (hidesChrome(usePathname())) return null;

  const columns = [
    {
      title: t("site.footer.explore"),
      links: [
        [t("site.nav.careers"), "/explore-careers"],
        [t("site.nav.map"), "/map"],
        [t("site.nav.events"), "/events"],
        [t("site.nav.projects"), "/projects"],
      ],
    },
    {
      title: t("site.footer.community"),
      links: [
        [t("site.footer.posts"), "/community"],
        [t("site.footer.quiz"), "/preQuiz"],
        [t("site.footer.pioneers"), "/references"],
      ],
    },
  ];

  return (
    <footer className="bg-dark-purple text-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div className="max-w-md">
            <Image src="/logoBlanco.png" alt="+Mujeres STEM" width={64} height={64} />
            <p className="mt-4 text-cream/85">{t("site.footer.about")}</p>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <h2 className="text-base text-light-pink">{c.title}</h2>
              <ul className="mt-2">
                {c.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="inline-block py-1.5 hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-light-pink">{t("site.footer.credits")}</p>
      </div>
    </footer>
  );
}
