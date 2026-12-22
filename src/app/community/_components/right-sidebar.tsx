"use client";

import Link from "next/link";
import { Card } from "@/components/ds";
import { ItemsSkeleton } from "@/components/ds/skeleton";
import { useI18n } from "@/lib/i18n";
import { EventData, ProjectData } from "./helpers";

export function RightSidebar({ events, projects }: {
  // undefined: cargando, null: no se pudo cargar
  events: EventData[] | null | undefined; projects: ProjectData[] | null | undefined;
}) {
  const { t, locale } = useI18n();
  const day = (date: string) => {
    const [y, m, d] = date.slice(0, 10).split("-").map(Number);
    return { d, month: new Date(y, m - 1, d).toLocaleDateString(locale === "es" ? "es-MX" : "en-US", { month: "short" }) };
  };

  return (
    <aside className="space-y-6">
      <Card>
        <h2 className="mb-3 text-lg font-bold text-dark-purple">{t("site.community.nextEvents")}</h2>
        {events === undefined && <ItemsSkeleton icon="h-14 w-14 rounded-xl" lines={2} />}
        {events === null && <p className="text-sm text-ink-soft">{t("site.common.loadError")}</p>}
        {events?.length === 0 && <p className="text-sm text-ink-soft">{t("site.community.noEvents")}</p>}
        <ul className="space-y-3">
          {events?.map((e) => {
            const { d, month } = day(e.date);
            return (
              <li key={e.id}>
                <Link href={`/events/${e.id}`} className="group flex items-center gap-3">
                  <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-lilac leading-tight text-strong-purple">
                    <span className="text-xl font-bold">{d}</span><span className="text-xs font-semibold">{month}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold leading-snug text-dark-purple group-hover:text-strong-purple">{e.title}</span>
                    <span className="block text-sm text-ink-soft">{e.hour}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/events" className="mt-3 inline-block py-1 font-semibold text-strong-purple hover:underline">{t("site.community.seeEvents")}</Link>
      </Card>
      <Card>
        <h2 className="mb-3 text-lg font-bold text-dark-purple">{t("site.community.openProjects")}</h2>
        {projects === undefined && <ItemsSkeleton icon="" lines={2} />}
        {projects === null && <p className="text-sm text-ink-soft">{t("site.common.loadError")}</p>}
        {projects?.length === 0 && <p className="text-sm text-ink-soft">{t("site.community.noProjects")}</p>}
        <ul className="space-y-3">
          {projects?.map((p) => (
            <li key={p.id}>
              <Link href={`/projects?p=${p.id}`} className="font-semibold text-dark-purple hover:text-strong-purple">{p.nombre}</Link>
              {p.cupoMaximo != null && <p className="text-sm text-ink-soft">{t("site.projects.spots", { n: p.acceptedCount, total: p.cupoMaximo })}</p>}
            </li>
          ))}
        </ul>
        <Link href="/projects" className="mt-3 inline-block py-1 font-semibold text-strong-purple hover:underline">{t("site.community.seeProjects")}</Link>
      </Card>
    </aside>
  );
}
