"use client";

import Link from "next/link";
import { QuizShell } from "@/app/quiz/_components/quiz-shell";
import { button } from "@/components/ds";
import { StemStar } from "@/components/stem-star";
import { useI18n } from "@/lib/i18n";

export default function WelcomeQuiz() {
  const { t } = useI18n();
  return (
    <QuizShell>
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 pb-10 lg:grid-cols-2">
        <div className="order-last lg:order-none">
          <h1 className="text-4xl font-bold leading-[1.08] text-cream sm:text-5xl xl:text-6xl">{t("site.quiz.introTitle")}</h1>
          <p className="mt-5 max-w-lg text-lg text-lilac sm:text-xl">{t("site.quiz.introText")}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-light-pink">
            {["fact1", "fact2", "fact3"].map((k) => <li key={k}>{t(`site.quiz.${k}`)}</li>)}
          </ul>
          <Link href="/quiz" className={button("highlight", "mt-8 w-full px-10 text-lg sm:w-auto")}>{t("site.quiz.start")}</Link>
        </div>
        <StemStar className="mx-auto w-full max-w-[340px] sm:max-w-[460px] lg:max-w-none" />
      </div>
    </QuizShell>
  );
}
