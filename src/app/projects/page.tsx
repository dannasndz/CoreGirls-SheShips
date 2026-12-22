"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Plus, X } from "lucide-react";
import { button, chip, Container, Notice } from "@/components/ds";
import { ProjectCard } from "@/components/project-card";
import { CreateProjectModal } from "@/app/community/_components/create-project-modal";
import type { ProjectData } from "@/app/community/_components/helpers";
import { api } from "@/lib/api-client";
import { canCreateProject } from "@/lib/projects-validation";
import { useI18n } from "@/lib/i18n";
import { ProjectDetail } from "./_components/project-detail";

const FILTERS = [["", "events.any"], ["abierto", "projects.open"], ["en_progreso", "projects.inProgress"], ["cerrado", "projects.closed"]];

function Projects() {
  const { t } = useI18n();
  const router = useRouter();
  const openId = useSearchParams().get("p");
  const { data: session, status: auth } = useSession();
  const [projects, setProjects] = useState<ProjectData[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState<{ edit: ProjectData | null } | null>(null);
  const [actionError, setActionError] = useState(false);

  const load = useCallback(() => {
    api<ProjectData[]>("/api/projects").then((r) => {
      setFailed(!r.ok);
      if (r.data) setProjects(r.data);
    });
  }, []);
  useEffect(load, [load, auth]);

  const close = useCallback(() => router.replace("/projects", { scroll: false }), [router]);
  const open = projects?.find((p) => p.id === openId);

  useEffect(() => {
    if (!open || form) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, form, close]);

  const act = (path: string, method = "POST", body?: unknown) => async () => {
    if (!session) return router.push(`/login?next=${encodeURIComponent(`/projects${openId ? `?p=${openId}` : ""}`)}`);
    const res = await api(path, method, body);
    setActionError(!res.ok);
    load();
  };

  const user = session?.user;
  const shown = (projects ?? []).filter((p) => !filter || p.estado === filter || (filter === "cerrado" && p.estado === "concluido"));

  return (
    <main className="min-h-[80vh] bg-cream py-8 sm:py-12">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold text-dark-purple">{t("site.projects.title")}</h1>
          {canCreateProject(user?.userType) && (
            <button className={button("primary")} onClick={() => setForm({ edit: null })}><Plus size={18} aria-hidden /> {t("site.projects.create")}</button>
          )}
        </div>
        <div className="my-6 flex flex-wrap gap-2">
          {FILTERS.map(([value, key]) => (
            <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)} className={chip(filter === value)}>{t(`site.${key}`)}</button>
          ))}
        </div>

        {actionError && !open && <p role="alert" className="mb-4 font-semibold text-danger">{t("site.common.actionError")}</p>}
        {failed ? (
          <Notice action={<button onClick={load} className={button("secondary")}>{t("site.common.retry")}</button>}>{t("site.common.loadError")}</Notice>
        ) : !projects ? (
          <p className="text-ink-soft">{t("site.common.loading")}</p>
        ) : shown.length === 0 ? (
          <Notice>{t("site.projects.empty")}</Notice>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <ProjectCard key={p.id} project={p} action={
                <button onClick={() => router.push(`/projects?p=${p.id}`, { scroll: false })} aria-label={`${t("site.projects.see")}: ${p.nombre}`}
                  className={button(p.estado === "abierto" ? "primary" : "secondary")}>
                  {t("site.projects.see")}
                </button>
              } />
            ))}
          </div>
        )}
      </Container>

      {open && !form && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-dark-purple/60 sm:items-center sm:p-6" onClick={close}>
          <div role="dialog" aria-modal="true" aria-labelledby="project-title" onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-[20px] bg-white p-5 sm:rounded-[20px] sm:p-8">
            <div className="mb-2 flex justify-end">
              <button autoFocus onClick={close} aria-label={t("site.nav.close")} className="rounded-full p-2 text-strong-purple hover:bg-lilac-soft"><X size={22} /></button>
            </div>
            <ProjectDetail
              project={open}
              currentUserId={user?.id}
              currentUserType={user?.userType}
              onEditProject={(p) => setForm({ edit: p })}
              onInterest={act(`/api/projects/${open.id}/interest`)}
              onRequest={act(`/api/projects/${open.id}/request`, "POST", {})}
              onCancelRequest={act(`/api/projects/${open.id}/request`, "DELETE")}
              onDecideRequest={(projectId, requestId, estado) => act(`/api/projects/${projectId}/requests/${requestId}`, "PUT", { estado })()}
            />
            {actionError && <p role="alert" className="mt-4 text-sm font-semibold text-danger">{t("site.common.actionError")}</p>}
          </div>
        </div>
      )}

      <CreateProjectModal open={form !== null} onClose={() => setForm(null)} onSaved={load}
        currentUser={{ id: user?.id ?? "", username: user?.name ?? "" }} editProject={form?.edit ?? null} />
    </main>
  );
}

export default function ProjectsPage() {
  return <Suspense><Projects /></Suspense>;
}
