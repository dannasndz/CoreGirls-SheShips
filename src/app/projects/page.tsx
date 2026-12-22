"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Plus } from "lucide-react";
import { button, chip, Container, Notice } from "@/components/ds";
import { ProjectCard } from "@/components/project-card";
import { CreateProjectModal } from "@/app/community/_components/create-project-modal";
import type { ProjectData } from "@/app/community/_components/helpers";
import { api } from "@/lib/api-client";
import { canCreateProject, projectEstado } from "@/lib/projects-validation";
import { ProjectCardsSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { useI18n } from "@/lib/i18n";

const FILTERS = [["", "events.any"], ["abierto", "projects.open"], ["en_progreso", "projects.inProgress"], ["cerrado", "projects.closed"]];

export default function ProjectsPage() {
  const { t } = useI18n();
  const { data: session, status: auth } = useSession();
  const [projects, setProjects] = useState<ProjectData[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    api<ProjectData[]>("/api/projects").then((r) => {
      setFailed(!r.ok);
      if (r.data) setProjects(r.data);
    });
  }, []);
  useEffect(load, [load, auth]);

  const user = session?.user;
  const shown = (projects ?? []).filter((p) => !filter || projectEstado(p.estado) === filter);

  return (
    <main className="min-h-[80vh] bg-cream py-8 sm:py-12">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold text-dark-purple">{t("site.projects.title")}</h1>
          {canCreateProject(user?.userType) && (
            <button className={button("primary")} onClick={() => setCreating(true)}><Plus size={18} aria-hidden /> {t("site.projects.create")}</button>
          )}
        </div>
        <div className="my-6 flex flex-wrap gap-2">
          {FILTERS.map(([value, key]) => (
            <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)} className={chip(filter === value)}>{t(`site.${key}`)}</button>
          ))}
        </div>

        {failed ? (
          <LoadError onRetry={() => { setFailed(false); load(); }} />
        ) : !projects ? (
          <ProjectCardsSkeleton />
        ) : shown.length === 0 ? (
          <Notice>{t("site.projects.empty")}</Notice>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        )}
      </Container>

      <CreateProjectModal open={creating} onClose={() => setCreating(false)} onSaved={load}
        currentUser={{ id: user?.id ?? "", username: user?.name ?? "" }} editProject={null} />
    </main>
  );
}
