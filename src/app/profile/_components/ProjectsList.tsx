"use client";

import Link from "next/link";
import { Card } from "@/components/ds";
import { ProjectStatus } from "@/components/project-card";
import { useI18n } from "@/lib/i18n";
import type { ProjectItem } from "./types";

export default function ProjectsList({ proyectos, own = false }: { proyectos: ProjectItem[]; own?: boolean }) {
  const { t } = useI18n();
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-dark-purple">{t("profile.projects")}</h2>
        {own && <Link href="/projects" className="font-semibold text-strong-purple hover:underline">{t("site.profile.addProject")}</Link>}
      </div>
      {proyectos.length === 0 ? <p className="mt-3 text-ink-soft">{t("profile.noProjects")}</p> : (
        <ul className="mt-4 space-y-5">
          {proyectos.map((p) => (
            <li key={p.id} className="grid gap-x-5 gap-y-1 sm:grid-cols-[56px_1fr_auto]">
              <span className="text-sm font-semibold text-strong-purple">{p.anio ?? (p.fechaInicio ?? p.fechaPublicacion).slice(0, 4)}</span>
              <div className="min-w-0">
                <Link href={`/projects?p=${p.id}`} className="font-semibold text-dark-purple hover:text-strong-purple hover:underline">{p.nombre}</Link>
                <p className="line-clamp-3 text-sm text-ink-soft">{p.descripcion}</p>
              </div>
              <span><ProjectStatus estado={p.estado} /></span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
