"use client";

import { use, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { CalendarDays, Check, CheckCircle2, Clock, Heart, MapPin, Megaphone, Pencil, Users, X } from "lucide-react";
import { button } from "@/components/ds";
import { DetailSkeleton } from "@/components/ds/skeleton";
import { DetailPage, DetailSection, Facts, Spots } from "@/components/detail-page";
import { useErrorDialog } from "@/components/error-dialog";
import { LoadError } from "@/components/load-error";
import { NotFoundView } from "@/components/not-found-view";
import { projectImage, ProjectStatus } from "@/components/project-card";
import { CreateProjectModal } from "@/app/community/_components/create-project-modal";
import { formatProjectDate, type ProjectData } from "@/app/community/_components/helpers";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { localDay } from "@/lib/local-time";
import { canExpressInterest, canManageProject, projectEstado } from "@/lib/projects-validation";

const chip = "rounded-full border border-girly-purple px-3 py-1 text-sm font-semibold text-lilac";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, locale } = useI18n();
  const showError = useErrorDialog();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [project, setProject] = useState<ProjectData | null>(null);
  const [problem, setProblem] = useState<"missing" | "failed" | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    return api<ProjectData>(`/api/projects/${id}`).then((r) => {
      setProblem(r.ok ? null : r.status === 404 ? "missing" : "failed");
      if (r.data) setProject(r.data);
    });
  }, [id]);
  useEffect(() => { load(); }, [load, status]);

  if (problem === "missing") return <NotFoundView title={t("site.projects.notFound")} />;
  if (!project) return problem ? <LoadError page onRetry={() => { setProblem(null); load(); }} /> : <DetailSkeleton />;

  const act = async (path: string, method = "POST", body?: unknown) => {
    if (!session) return router.push(`/login?next=${encodeURIComponent(pathname)}`);
    setBusy(true);
    const res = await api(`/api/projects/${id}/${path}`, method, body);
    if (!res.ok) showError(res, () => act(path, method, body));
    await load();
    setBusy(false);
  };

  const user = session?.user;
  const mine = canManageProject(user?.id, project.encargadas.map((e) => e.id));
  const taken = project.acceptedCount;
  const left = project.cupoMaximo == null ? null : Math.max(project.cupoMaximo - taken, 0);
  const closed = projectEstado(project.estado) === "cerrado" ? "isClosed"
    : project.fechaFin && project.fechaFin.slice(0, 10) < localDay() ? "isPast" : null;
  const request = project.mySolicitud?.estado;
  const pending = project.solicitudes.filter((s) => s.estado === "pendiente");
  const interested = project._count.interesadas;
  const [cover, ...photos] = project.imagenes;
  const dates = [project.fechaInicio, project.fechaFin].filter(Boolean).map((d) => formatProjectDate(d, locale)).join(" – ");
  const modality = project.modalidad && t(`projects.modalidades.${project.modalidad}`);

  return (
    <>
      <DetailPage
        back={{ href: "/projects", label: t("site.projects.back") }}
        menu={mine && <button onClick={() => setEditing(true)} className={button("onDark")}><Pencil size={16} aria-hidden /> {t("site.projects.edit")}</button>}
        title={project.nombre}
        meta={[{ Icon: MapPin, text: project.lugar }, { Icon: Users, text: modality }]}
        chips={project.areasSTEM.length > 0 && project.areasSTEM.map((a) => <span key={a} className={chip}>{t(`site.area.${a}`)}</span>)}
        badge={<ProjectStatus estado={project.estado} large />}
        image={projectImage(project)}
        imageIsPhoto={Boolean(cover)}
        aside={
          <>
            {closed ? <p className="text-lg font-semibold text-ink-soft">{t(`site.projects.${closed}`)}</p> : (
              <Spots taken={taken} total={project.cupoMaximo}
                label={left === null ? t("site.projects.noLimit") : left === 0 ? t("site.events.full") : t("site.events.spotsOf", { n: left, total: project.cupoMaximo! })} />
            )}
            <div className="mt-5 space-y-3">
              {mine ? <p className="rounded-xl bg-lilac p-3 font-semibold text-strong-purple">{t("site.projects.yours")}</p>
                : request === "aceptada" ? (
                  <p className="flex items-center gap-2 rounded-xl bg-lilac p-3 font-semibold text-strong-purple"><CheckCircle2 size={20} aria-hidden /> {t("site.projects.accepted")}</p>
                ) : request === "rechazada" ? <p className="font-semibold text-ink-soft">{t("site.projects.rejected")}</p>
                : request === "pendiente" ? (
                  <>
                    <p className="flex items-center gap-2 rounded-xl bg-lilac p-3 font-semibold text-strong-purple"><Clock size={20} aria-hidden /> {t("site.projects.pending")}</p>
                    <button onClick={() => act("request", "DELETE")} disabled={busy} className={button("secondary", "w-full")}>{t("site.projects.cancelRequest")}</button>
                  </>
                ) : !closed && left !== 0 && (
                  <button onClick={() => act("request", "POST", {})} disabled={busy} className={button("primary", "w-full")}>
                    {session ? t("site.projects.join") : t("site.projects.loginToJoin")}
                  </button>
                )}
              {!mine && canExpressInterest(user?.userType) && (
                <button onClick={() => act("interest")} disabled={busy} aria-pressed={project.interestedByMe} className={button("secondary", "w-full")}>
                  <Heart size={18} aria-hidden className={project.interestedByMe ? "fill-hot-pink text-hot-pink" : ""} />
                  {t(project.interestedByMe ? "site.projects.interestedByMe" : "site.projects.interested")}
                </button>
              )}
              {interested > 0 && <p className="text-sm text-ink-soft">{interested === 1 ? t("site.projects.interestedOne") : t("site.projects.interestedCount", { n: interested })}</p>}
            </div>
            <hr className="my-6 border-line" />
            <Facts items={[
              { Icon: CalendarDays, label: t("site.projects.dates"), value: dates },
              { Icon: MapPin, label: t("site.events.place"), value: project.lugar },
              { Icon: Users, label: t("site.events.modality"), value: modality },
              { Icon: Megaphone, label: t("site.projects.published"), value: formatProjectDate(project.fechaPublicacion, locale) },
            ]} />
          </>
        }
      >
        {mine && (
          <DetailSection title={t("site.projects.requests", { n: pending.length })}>
            {pending.length === 0 ? <p className="text-ink-soft">{t("site.projects.noRequests")}</p> : (
              <ul className="space-y-3">
                {pending.map((s) => {
                  const name = s.user.fullName || s.user.username;
                  return (
                    <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-lilac-soft p-4">
                      <UserAvatar user={s.user} size={44} />
                      <div className="min-w-0 flex-1 basis-40">
                        <p className="font-semibold text-dark-purple">{name}</p>
                        {s.message && <p className="break-words text-ink-soft">{s.message}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => act(`requests/${s.id}`, "PUT", { estado: "aceptada" })} disabled={busy} aria-label={`${t("site.projects.accept")}: ${name}`} className={button("primary")}><Check size={18} aria-hidden /> {t("site.projects.accept")}</button>
                        <button onClick={() => act(`requests/${s.id}`, "PUT", { estado: "rechazada" })} disabled={busy} aria-label={`${t("site.projects.decline")}: ${name}`} className={button("ghost")}><X size={18} aria-hidden /> {t("site.projects.decline")}</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </DetailSection>
        )}
        <DetailSection title={t("site.projects.about")}>
          <p className="whitespace-pre-line break-words text-lg text-dark-purple">{project.descripcion}</p>
        </DetailSection>
        {project.perfilInteresadas && (
          <DetailSection title={t("site.projects.lookingFor")}>
            <p className="break-words text-lg text-dark-purple">{project.perfilInteresadas}</p>
          </DetailSection>
        )}
        {photos.length > 0 && (
          <DetailSection title={t("site.projects.photos")}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((url, i) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-lilac">
                  <Image src={url} alt={t("site.projects.photo", { n: i + 2, name: project.nombre })} fill unoptimized sizes="33vw" className="object-cover" />
                </a>
              ))}
            </div>
          </DetailSection>
        )}
        <DetailSection title={t(project.encargadas.length === 1 ? "site.projects.lead" : "site.projects.leads")}>
          <ul className="flex flex-wrap gap-x-8 gap-y-4">
            {project.encargadas.map((e) => (
              <li key={e.id} className="flex items-center gap-3">
                <UserAvatar user={e} size={52} linked={Boolean(session)} />
                <span className="text-lg font-semibold text-dark-purple">{e.fullName || e.username}</span>
              </li>
            ))}
          </ul>
        </DetailSection>
      </DetailPage>

      <CreateProjectModal open={editing} onClose={() => setEditing(false)} onSaved={load}
        currentUser={{ id: user?.id ?? "", username: user?.name ?? "" }} editProject={project} />
    </>
  );
}
