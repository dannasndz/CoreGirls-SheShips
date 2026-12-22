"use client";

import Link from "next/link";
import { button, Tag } from "@/components/ds";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import type { ProjectData } from "@/app/community/_components/helpers";
import { useI18n } from "@/lib/i18n";
import { projectEstado } from "@/lib/projects-validation";

export function ProjectStatus({ estado, large }: { estado: string; large?: boolean }) {
  const { t } = useI18n();
  const key = projectEstado(estado);
  const known = ["abierto", "en_progreso", "cerrado"].includes(key);
  return (
    <Tag large={large} tone={estado === "abierto" ? "ok" : estado === "en_progreso" ? "lilac" : "neutral"}>
      {known ? t(`projects.estados.${key}`) : estado}
    </Tag>
  );
}

const AREA_IMAGES: Record<string, string> = {
  CIENCIA: "/science-card.png", TECNOLOGIA: "/tech-card.png", INGENIERIA: "/engineer-card.png", MATEMATICAS: "/math-card.png",
};

/** Primera foto del proyecto o, si no tiene, la ilustración de su área. */
export function projectImage(project: Pick<ProjectData, "imagenes" | "areasSTEM">) {
  return project.imagenes[0] ?? AREA_IMAGES[project.areasSTEM[0]] ?? "/science-card.png";
}

export function ProjectCard({ project, preview = false }: { project: ProjectData; preview?: boolean }) {
  const { t } = useI18n();
  const lead = project.encargadas[0];
  const place = [project.lugar, project.modalidad && t(`projects.modalidades.${project.modalidad}`)].filter(Boolean).join(", ");

  return (
    <article className="flex flex-col rounded-[20px] border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        {lead ? (
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-dark-purple">
            <UserAvatar user={lead} size={36} linked={false} />
            <span className="truncate">{lead.fullName || lead.username}</span>
          </span>
        ) : <span />}
        <ProjectStatus estado={project.estado} />
      </div>
      <h3 className="mt-3 text-xl font-bold leading-snug text-dark-purple">
        {preview ? project.nombre : <Link href={`/projects/${project.id}`} className="hover:text-strong-purple">{project.nombre}</Link>}
      </h3>
      <p className="mt-2 line-clamp-3 text-dark-purple">{project.descripcion}</p>
      {project.perfilInteresadas && (
        <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{t("site.projects.seeking", { who: project.perfilInteresadas })}</p>
      )}
      {place && <p className="mt-1 text-sm text-ink-soft">{place}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
        <span className="text-sm font-semibold text-strong-purple">
          {project.cupoMaximo != null
            ? t("site.projects.spots", { n: project.acceptedCount ?? 0, total: project.cupoMaximo })
            : t("site.projects.noLimit")}
        </span>
        {!preview && (
          <Link href={`/projects/${project.id}`} aria-label={`${t("site.projects.see")}: ${project.nombre}`} className={button("secondary")}>{t("site.projects.see")}</Link>
        )}
      </div>
    </article>
  );
}
