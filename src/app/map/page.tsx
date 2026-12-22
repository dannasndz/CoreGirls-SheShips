"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, X } from "lucide-react";
import { BcMap } from "@/components/bc-map";
import { button, Card, chip, Container, Notice, Tag } from "@/components/ds";
import { ProjectStatus } from "@/components/project-card";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { api } from "@/lib/api-client";
import { AREAS, CAMPUSES, countByCampus, filterReferentes, isCampus, type AreaKey, type CampusKey, type Referente } from "@/lib/referentes";
import { RowsSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const rowClass =
  "flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left transition hover:border-girly-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-girly-purple";

export default function MapPage() {
  const { t } = useI18n();
  const { data: session } = useSession();
  const [list, setList] = useState<Referente[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [area, setArea] = useState<AreaKey | null>(null);
  const [campus, setCampus] = useState<CampusKey | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    api<Referente[]>("/api/referentes").then((r) => {
      setFailed(!r.ok);
      if (r.data) setList(r.data);
      // La portada enlaza a cada campus con /map#ENSENADA.
      const wanted = window.location.hash.slice(1);
      if (isCampus(wanted)) setCampus(wanted);
    });
  }, [attempt]);

  const inArea = filterReferentes(list ?? [], { area });
  const counts = countByCampus(inArea);
  const shown = campus ? filterReferentes(inArea, { campus }) : [];
  const selected = shown.find((r) => r.id === selectedId);
  const total = campus ? shown.length : inArea.length;

  const pick = (c: CampusKey | null) => { setCampus(c); setSelectedId(null); };

  return (
    <main className="min-h-[80vh] bg-cream py-8 sm:py-10">
      <Container className={cn("grid items-start gap-8 lg:grid-cols-[360px_1fr]", selected && "xl:grid-cols-[360px_1fr_360px]")}>
        <div>
          {campus && (
            <button onClick={() => pick(null)} className="mb-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-strong-purple hover:underline">
              <ArrowLeft size={16} aria-hidden /> {t("site.map.allMunicipios")}
            </button>
          )}
          <h1 className="text-4xl font-bold text-dark-purple">{campus ? t(`site.campus.${campus}`) : t("site.map.title")}</h1>
          <p className="mt-2 text-ink-soft" aria-live="polite">
            {campus && list ? (total === 1 ? t("site.map.one") : t("site.map.many", { n: total })) : t("site.map.subtitle")}
          </p>
          <div className="my-5 flex flex-wrap gap-2">
            <button onClick={() => setArea(null)} aria-pressed={!area} className={chip(!area)}>{t("site.common.all")}</button>
            {AREAS.map((a) => (
              <button key={a} onClick={() => setArea(a)} aria-pressed={area === a} className={chip(area === a)}>{t(`site.area.${a}`)}</button>
            ))}
          </div>

          {failed ? (
            <LoadError onRetry={() => { setFailed(false); setAttempt((n) => n + 1); }} />
          ) : !list ? (
            <RowsSkeleton count={7} />
          ) : !campus ? (
            <ul className="space-y-2">
              {CAMPUSES.map((c) => (
                <li key={c}>
                  <button onClick={() => pick(c)} className={rowClass}>
                    <span className="flex-1 font-semibold text-dark-purple">{t(`site.campus.${c}`)}</span>
                    <span className={cn("min-w-8 rounded-full px-2.5 py-0.5 text-center text-sm font-bold", counts[c] ? "bg-lilac text-strong-purple" : "bg-line text-ink-soft")}>{counts[c]}</span>
                    <ChevronRight size={18} className="text-strong-purple" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : shown.length === 0 ? (
            <Notice>{t("site.map.empty")}</Notice>
          ) : (
            <ul className="space-y-2">
              {shown.map((r) => (
                <li key={r.id}>
                  <button onClick={() => setSelectedId(r.id)} aria-pressed={r.id === selectedId}
                    className={cn(rowClass, r.manual && "border-dashed", r.id === selectedId && "border-strong-purple bg-lilac-soft")}>
                    <UserAvatar user={{ id: r.id, username: r.nombre, avatarUrl: r.fotoUrl }} size={48} linked={false} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-dark-purple">{r.nombre}</span>
                      <span className="block text-sm text-ink-soft">{[r.areaSTEM && t(`site.area.${r.areaSTEM}`), r.sector].filter(Boolean).join(", ")}</span>
                      {r.manual && <span className="block text-xs font-semibold text-strong-purple">{t("site.map.addedByAdmin")}</span>}
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-strong-purple" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <Card className="lg:col-start-2 xl:order-last xl:col-start-3">
            <div className="flex items-start justify-between">
              <UserAvatar user={{ id: selected.id, username: selected.nombre, avatarUrl: selected.fotoUrl }} size={96} linked={false} />
              <button onClick={() => setSelectedId(null)} aria-label={t("site.nav.close")} className="rounded-full p-2 text-strong-purple hover:bg-lilac-soft"><X size={22} /></button>
            </div>
            <h2 className="mt-4 text-2xl font-bold text-dark-purple">{selected.nombre}</h2>
            <p className="text-strong-purple">
              {[selected.areaSTEM && t(`site.area.${selected.areaSTEM}`), t("site.profile.campusOf", { campus: t(`site.campus.${selected.campus}`) })].filter(Boolean).join(", ")}
            </p>
            {selected.descripcion && <p className="mt-3 whitespace-pre-line text-dark-purple">{selected.descripcion}</p>}
            {selected.materias.length > 0 && (
              <>
                <h3 className="mt-5 font-sans text-sm font-bold text-dark-purple">{t("site.map.subjects")}</h3>
                <div className="mt-2 flex flex-wrap gap-2">{selected.materias.map((m) => <Tag key={m}>{m}</Tag>)}</div>
              </>
            )}
            {selected.proyectos.length > 0 && (
              <>
                <h3 className="mt-5 font-sans text-sm font-bold text-dark-purple">{t("site.map.projects")}</h3>
                <ul className="mt-2 space-y-2">
                  {selected.proyectos.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3">
                      <Link href={`/projects/${p.id}`} className="text-dark-purple hover:text-strong-purple hover:underline">{p.nombre}</Link>
                      <ProjectStatus estado={p.estado} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {!selected.manual && (
              <Link
                href={session ? `/profile/${selected.id}` : `/login?next=${encodeURIComponent(`/profile/${selected.id}`)}`}
                className={button("primary", "mt-6 w-full")}
              >
                {session ? t("site.map.seeProfile") : t("site.map.loginForProfile")}
              </Link>
            )}
          </Card>
        )}

        <BcMap counts={counts} selected={campus} onSelect={pick}
          className={cn("order-first mx-auto h-[340px] w-full lg:sticky lg:top-24 lg:order-none lg:h-[calc(100vh-8rem)] lg:max-h-[760px]", !list && !failed && "animate-pulse motion-reduce:animate-none")} />
      </Container>
    </main>
  );
}
