"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { button, Card, Container, Tag } from "@/components/ds";
import { StemStar } from "@/components/stem-star";
import { careers as careersEn } from "@/data/careers";
import { careersEs } from "@/data/careers.es";
import { roleModels } from "@/data/roleModels";
import { api } from "@/lib/api-client";
import { QuizResultSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { useI18n } from "@/lib/i18n";
import { careerImage, parseScore, STEM_TYPES, topTypes } from "@/lib/quiz";
import type { Score } from "@/types/quiz";

const AREA = { S: "CIENCIA", T: "TECNOLOGIA", E: "INGENIERIA", M: "MATEMATICAS" } as const;
interface Saved { quizResult: { career: string; answers: { score?: Partial<Score> } | null } | null }

function QuizResult() {
  const { t, locale } = useI18n();
  const params = useSearchParams();
  const { status } = useSession();
  const fromUrl = params.has("career");
  const [saved, setSaved] = useState<Saved | null | undefined>(); // null: no se pudo cargar

  // Sin datos en la dirección, se muestra el último resultado guardado en la cuenta.
  const load = useCallback(() => {
    if (!fromUrl && status === "authenticated") api<Saved>("/api/profile").then((r) => setSaved(r.data));
  }, [fromUrl, status]);
  useEffect(load, [load]);

  const careers = locale === "es" ? careersEs : careersEn;
  const career = careers.find((c) => c.id === (fromUrl ? params.get("career") : saved?.quizResult?.career));
  const score = parseScore((s) => (fromUrl ? params.get(s) : saved?.quizResult?.answers?.score?.[s]));
  const loading = !fromUrl && (status === "loading" || (status === "authenticated" && saved === undefined));

  if (loading) return <QuizResultSkeleton />;
  if (saved === null) return <LoadError page onRetry={load} />;
  if (!career || !score) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-dark-purple px-5 py-16 text-center">
        <h1 className="text-3xl font-bold text-cream sm:text-4xl">{t("site.quiz.noResult")}</h1>
        <p className="mt-3 text-lg text-lilac">{t("site.quiz.noResultText")}</p>
        <Link href="/preQuiz" className={button("highlight", "mt-8")}>{t("site.home.quizCta")}</Link>
      </main>
    );
  }

  const area = t(`site.area.${AREA[career.category]}`);
  const total = STEM_TYPES.reduce((n, s) => n + score[s], 0);
  const tied = topTypes(score).filter((s) => s !== career.category);
  const others = careers.filter((c) => c.category === career.category && c.id !== career.id).sort((a, b) => Number(b.growth) - Number(a.growth)).slice(0, 4);
  const exploreUrl = `/explore-careers?category=${career.category}`;

  return (
    <main className="bg-cream">
      <section className="bg-dark-purple text-cream">
        <Container className="grid items-center gap-8 py-12 lg:min-h-[560px] lg:grid-cols-2">
          <div>
            <h1 className="text-cream">
              <span className="block font-sans text-xl font-semibold text-light-pink">{t("quizResult.youCouldBe")}</span>
              <span className="mt-2 block text-4xl font-bold leading-[1.08] sm:text-5xl xl:text-6xl">{career.name}</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-lilac">{t(`quizResult.categoryDescriptions.${career.category}`)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={exploreUrl} className={button("highlight")}>{t("site.quiz.explore", { area })} <ArrowRight size={18} aria-hidden /></Link>
              <Link href="/preQuiz" className={button("onDark")}><RotateCcw size={18} aria-hidden /> {t("quizResult.retakeQuiz")}</Link>
            </div>
          </div>
          <div>
            <StemStar score={score} className="mx-auto w-full max-w-[560px]" />
            <p className="mt-2 text-center text-cream">{t("site.quiz.basis", { area, n: score[career.category], total })}</p>
            {tied.length > 0 && <p className="mt-1 text-center text-lilac">{t("site.quiz.tie", { area: tied.map((s) => t(`site.area.${AREA[s]}`)).join(", ") })}</p>}
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-16">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_400px]">
          <div className="min-w-0">
            <div className="grid gap-6 sm:grid-cols-[240px_1fr] sm:gap-8">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-lilac sm:aspect-square">
                <Image src={careerImage(career.id)} alt="" fill sizes="(max-width: 640px) 100vw, 240px" className="object-cover" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-dark-purple">{t("site.quiz.about")}</h2>
                <p className="mt-3 text-lg text-dark-purple">{career.description}</p>
              </div>
            </div>
            <h2 className="mt-10 text-2xl font-bold text-dark-purple">{t("quizResult.leadersInField")}</h2>
            <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-5">
              {career.leaders.map((l) => {
                const photo = roleModels.find((m) => m.name === l.name)?.photo;
                return (
                  <li key={l.name} className="flex items-center gap-4">
                    <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lilac font-heading text-xl font-bold text-strong-purple">
                      {photo ? <Image src={photo} alt="" fill sizes="64px" className="object-cover" /> : l.name[0]}
                    </span>
                    <span><span className="block font-semibold text-dark-purple">{l.name}</span><span className="text-ink-soft">{l.country}</span></span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-6">
            <Card>
              <h2 className="text-xl font-bold text-dark-purple">{t("quizResult.whatToStudy")}</h2>
              <ul className="mt-3 divide-y divide-line">{career.studyPaths.map((p) => <li key={p} className="py-2.5 font-semibold text-dark-purple">{p}</li>)}</ul>
              <h2 className="mt-5 text-xl font-bold text-dark-purple">{t("quizResult.relatedCareers")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">{career.relatedCareers.map((r) => <Tag key={r}>{r}</Tag>)}</div>
            </Card>
            {status === "unauthenticated" && (
              <div className="rounded-[20px] bg-lilac p-6">
                <h2 className="text-xl font-bold text-strong-purple">{t("site.quiz.saveTitle")}</h2>
                <p className="mt-2 text-dark-purple">{t("site.quiz.saveText")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/register" className={button("primary")}>{t("site.nav.signup")}</Link>
                  <Link href="/login?next=/profile" className={button("ghost", "hover:bg-white/50")}>{t("site.nav.login")}</Link>
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-lilac-soft py-14 sm:py-16">
        <Container>
          <h2 className="text-3xl font-bold text-dark-purple">{t("site.quiz.othersTitle", { area })}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
            {others.map((c) => (
              <li key={c.id}>
                <div className="relative aspect-square overflow-hidden rounded-[20px] bg-lilac"><Image src={careerImage(c.id)} alt="" fill sizes="(max-width: 1024px) 50vw, 300px" className="object-cover" /></div>
                <h3 className="mt-3 text-lg font-bold text-dark-purple">{c.name}</h3>
                <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{c.description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </main>
  );
}

export default function QuizResultPage() {
  return <Suspense fallback={<QuizResultSkeleton />}><QuizResult /></Suspense>;
}
