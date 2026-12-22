"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Question from "@/app/quiz/_components/question";
import ProgressBar from "@/app/quiz/_components/progressBar";
import { QuizShell } from "@/app/quiz/_components/quiz-shell";
import { button } from "@/components/ds";
import { careers } from "@/data/careers";
import { questions as questionsEn } from "@/data/quizQuestions";
import { questionsEs } from "@/data/quizQuestions.es";
import { useI18n } from "@/lib/i18n";
import { PENDING_QUIZ, pickCareer, resultUrl, scoreAnswers, type Answers } from "@/lib/quiz";

export default function QuizPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [current, setCurrent] = useState(0);
  const [moved, setMoved] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});

  const questions = locale === "es" ? questionsEs : questionsEn;
  const question = questions[current];
  const answered = answers[current] !== undefined;
  const last = current === questions.length - 1;

  const go = (to: number) => { setCurrent(to); setMoved(true); window.scrollTo(0, 0); };
  const finish = () => {
    const career = pickCareer(answers, careers);
    // SavePendingQuiz lo guarda en la cuenta en cuanto haya sesión.
    sessionStorage.setItem(PENDING_QUIZ, JSON.stringify({ answers, career: career.id }));
    router.push(resultUrl(career.id, scoreAnswers(answers)));
  };

  return (
    <QuizShell>
      <div className="mx-auto w-full max-w-6xl flex-1">
        <ProgressBar current={current} answered={Object.keys(answers).map(Number)} total={questions.length} stage={question.stage} />
        <div className="mt-4 sm:mt-5">
          <Question key={question.id} data={question} moveFocus={moved} selectedAnswer={answers[current]}
            onAnswer={(type) => setAnswers((a) => ({ ...a, [current]: type }))} />
        </div>
        <div aria-live="polite" className="mt-5 min-h-14 text-lilac">
          {answered
            ? <p className="rise-in max-w-4xl"><strong className="text-light-pink">{t("site.quiz.didYouKnow")}.</strong> {question.funFact}</p>
            : <p>{t("site.quiz.pick")}</p>}
        </div>
      </div>
      <div className="sticky bottom-0 -mx-4 bg-dark-purple px-4 py-4 sm:-mx-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          {current > 0
            ? <button onClick={() => go(current - 1)} className={button("onDark", "border-transparent px-3")}><ArrowLeft size={18} aria-hidden /> {t("quiz.back")}</button>
            : <span />}
          <button onClick={() => (last ? finish() : go(current + 1))} disabled={!answered} className={button("highlight", "px-8")}>
            {last ? t("quiz.seeResults") : t("quiz.next")} <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </div>
    </QuizShell>
  );
}
