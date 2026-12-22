"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { BcMap } from "@/components/bc-map";
import { button, Container, Notice, starPath } from "@/components/ds";
import { EventCard } from "@/components/event-card";
import { ProjectCard } from "@/components/project-card";
import type { EventData, ProjectData } from "@/app/community/_components/helpers";
import { roleModels as roleModelsEn } from "@/data/roleModels";
import { roleModelsEs } from "@/data/roleModels.es";
import { api } from "@/lib/api-client";
import { isCancelled, isPast } from "@/lib/events-filter";
import { countByCampus, type Referente } from "@/lib/referentes";
import { EventCardsSkeleton, ProjectCardsSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const PIONEERS = ["Julieta Fierro", "Silvia Torres-Peimbert", "Helia Bravo Hollis", "Evangelina Villegas"];
const STEM = [["/science-card.png", "CIENCIA"], ["/tech-card.png", "TECNOLOGIA"], ["/engineer-card.png", "INGENIERIA"], ["/math-card.png", "MATEMATICAS"]];
const SKY = [[60, 90, 6], [180, 40, 4], [470, 60, 5], [620, 120, 4], [760, 50, 7], [520, 330, 6], [860, 260, 5], [700, 420, 4]];

function Heading({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-3xl font-bold text-dark-purple sm:text-4xl">{title}</h2>
        <p className="mt-2 text-lg text-ink-soft">{text}</p>
      </div>
      {action}
    </div>
  );
}

export default function HomeContent() {
  const { t, locale } = useI18n();
  const { status } = useSession();
  const [events, setEvents] = useState<EventData[] | null | undefined>() // null: no se pudo cargar;
  const [projects, setProjects] = useState<ProjectData[] | null | undefined>();
  const [referentes, setReferentes] = useState<Referente[] | null>(null);

  const loadEvents = useCallback(() => {
    api<EventData[]>("/api/events").then((r) =>
      setEvents(r.data && r.data.filter((e) => !isCancelled(e) && !isPast(e)).slice(0, 3)));
  }, []);
  const loadProjects = useCallback(() => {
    api<ProjectData[]>("/api/projects").then((r) =>
      setProjects(r.data && r.data.filter((p) => p.estado === "abierto").slice(0, 2)));
  }, []);
  useEffect(() => {
    loadEvents();
    loadProjects();
    api<Referente[]>("/api/referentes").then((r) => setReferentes(r.data ?? []));
  }, [loadEvents, loadProjects]);

  const models = locale === "es" ? roleModelsEs : roleModelsEn;
  const pioneers = PIONEERS.flatMap((name) => models.find((m) => m.name === name) ?? []);
  const guest = status === "unauthenticated";

  return (
    <main className="bg-cream">
      <section className="relative overflow-hidden bg-dark-purple text-cream">
        <svg viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 hidden h-full w-full lg:block">
          {SKY.map(([x, y, r]) => (
            <path key={`${x}-${y}`} d={starPath(x, y, r)} className="star-twinkle fill-girly-purple" style={{ animationDelay: `${x % 5}s` }} />
          ))}
        </svg>
        <Container className="relative grid items-center gap-6 lg:min-h-[620px] lg:grid-cols-2">
          <div className="pt-14 lg:py-20">
            <h1 className="text-4xl font-bold leading-[1.08] text-cream sm:text-5xl xl:text-6xl">{t("site.home.title")}</h1>
            <p className="mt-5 max-w-xl text-xl text-lilac">{t("site.home.subtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/map" className={button("highlight")}>{t("site.home.explore")}</Link>
              {guest && <Link href="/register" className={button("onDark")}>{t("site.nav.signup")}</Link>}
            </div>
          </div>
          <BcMap dark counts={countByCampus(referentes ?? [])} className={cn("mx-auto h-[380px] w-full sm:h-[460px] lg:my-6 lg:h-[572px]", !referentes && "animate-pulse motion-reduce:animate-none")} />
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <Heading title={t("site.home.eventsTitle")} text={t("site.home.eventsText")}
            action={<Link href="/events" className={button("secondary")}>{t("site.home.eventsAll")}</Link>} />
          {events === undefined ? <EventCardsSkeleton count={3} />
            : events === null ? <LoadError onRetry={() => { setEvents(undefined); loadEvents(); }} />
            : events.length === 0 ? <Notice>{t("site.home.eventsEmpty")}</Notice> : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          )}
        </Container>
      </section>

      <section className="bg-lilac py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div className="self-center">
            <h2 className="text-3xl font-bold text-dark-purple sm:text-4xl">{t("site.home.projectsTitle")}</h2>
            <p className="mt-4 text-lg text-dark-purple">{t("site.home.projectsText")}</p>
            <Link href="/projects" className={button("primary", "mt-6")}>{t("site.home.projectsAll")}</Link>
          </div>
          {projects === undefined ? <ProjectCardsSkeleton count={2} className="grid gap-6 sm:grid-cols-2" />
            : projects === null ? <LoadError onRetry={() => { setProjects(undefined); loadProjects(); }} />
            : projects.length === 0 ? <Notice>{t("site.home.projectsEmpty")}</Notice> : (
            <div className="grid gap-6 sm:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} action={
                  <Link href={`/projects?p=${p.id}`} aria-label={`${t("site.projects.see")}: ${p.nombre}`} className={button("primary")}>{t("site.projects.see")}</Link>
                } />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-[3fr_2fr]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STEM.map(([src, area]) => (
              <div key={src} className="relative aspect-[9/16] overflow-hidden rounded-[20px] sm:aspect-[9/20]">
                <Image src={src} alt="" fill sizes="(min-width: 640px) 200px, 50vw" className="object-cover" />
                <span className="absolute bottom-3 left-3 rounded-full bg-dark-purple px-3 py-0.5 text-sm font-semibold text-cream">{t(`site.area.${area}`)}</span>
              </div>
            ))}
          </div>
          <div>
            <h2 className="text-3xl font-bold text-dark-purple sm:text-4xl">{t("site.home.quizTitle")}</h2>
            <p className="mt-4 text-lg text-dark-purple">{t("site.home.quizText")}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/preQuiz" className={button("highlight")}>{t("site.home.quizCta")}</Link>
              <Link href="/explore-careers" className={button("ghost")}>{t("site.home.quizCareers")}</Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-lilac-soft py-16 sm:py-20">
        <Container>
          <Heading title={t("site.home.pioneersTitle")} text={t("site.home.pioneersText")}
            action={<Link href="/references" className={button("secondary")}>{t("site.home.pioneersAll")}</Link>} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-6">
            {pioneers.map((p) => (
              <article key={p.id}>
                <div className="relative aspect-square overflow-hidden rounded-[20px] bg-lilac">
                  <Image src={p.photo} alt={p.name} fill sizes="(min-width: 1024px) 300px, 50vw" className="object-cover" />
                </div>
                <h3 className="mt-3 text-lg font-bold text-dark-purple">{p.name}</h3>
                <p className="text-sm font-semibold text-strong-purple">{p.field}</p>
                <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{p.summary}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="overflow-hidden bg-[#fff8f3] pt-16 text-center sm:pt-20">
        <Container className={cn("pb-6")}>
          <h2 className="text-3xl font-bold text-dark-purple sm:text-4xl">{t("site.home.closingTitle")}</h2>
          {guest && (
            <>
              <p className="mt-3 text-lg text-ink-soft">{t("site.home.closingText")}</p>
              <Link href="/register" className={button("primary", "mt-6")}>{t("site.nav.signup")}</Link>
            </>
          )}
        </Container>
        <Image src="/community-people.png" alt="" width={1280} height={500} className="mx-auto block w-[1280px] max-w-none -translate-x-[calc((1280px-100vw)/2)] xl:max-w-full xl:translate-x-0" />
      </section>
    </main>
  );
}
