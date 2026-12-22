"use client";

import { starPath } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Alturas de la constelación: se repiten por etapa, con variación.
const Y = [30, 14, 24, 10, 28, 18, 34, 20, 32, 12, 26, 16, 30, 20, 10];

/** Una estrella por pregunta: las respondidas se encienden y se unen. */
export default function ProgressBar({ current, answered, total, stage }: {
  current: number; answered: number[]; total: number; stage: string;
}) {
  const { t } = useI18n();
  const at = (i: number) => [20 + i * 40, Y[i % Y.length]] as const;
  const done = new Set(answered);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm sm:text-base">
        <p className="font-semibold text-light-pink">{stage}</p>
        <p className="shrink-0 text-lilac">{t("site.quiz.questionOf", { n: current + 1, total })}</p>
      </div>
      <svg viewBox={`0 -5 ${total * 40} 54`} role="progressbar" aria-label={t("site.nav.quiz")} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done.size} className="mt-2 w-full">
        {Array.from({ length: total - 1 }, (_, i) => {
          const [x1, y1] = at(i), [x2, y2] = at(i + 1);
          const lit = done.has(i) && done.has(i + 1);
          return <line key={i} {...{ x1, y1, x2, y2 }} strokeWidth={1.5} className={cn("transition-colors duration-500", lit ? "stroke-light-pink" : "stroke-cream/10")} />;
        })}
        {Array.from({ length: total }, (_, i) => {
          const [x, y] = at(i);
          return (
            <g key={i}>
              {i === current && <circle cx={x} cy={y} r={13} strokeWidth={1.5} className="fill-dark-purple stroke-hot-pink" />}
              {done.has(i)
                ? <path d={starPath(x, y, 10)} className="star-grow fill-cream" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
                : <circle cx={x} cy={y} r={3} className={i === current ? "fill-hot-pink" : "fill-girly-purple"} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
