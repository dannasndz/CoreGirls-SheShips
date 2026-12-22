"use client";

import { topTypes } from "@/lib/quiz";
import { useI18n } from "@/lib/i18n";
import type { Score, StemType } from "@/types/quiz";

const AREA = { S: "CIENCIA", T: "TECNOLOGIA", E: "INGENIERIA", M: "MATEMATICAS" } as const;
const TIPS: { type: StemType; dx: number; dy: number; x: number; y: number; anchor: "start" | "middle" | "end" }[] = [
  { type: "S", dx: 0, dy: -1, x: 0, y: -150, anchor: "middle" },
  { type: "T", dx: 1, dy: 0, x: 132, y: -4, anchor: "start" },
  { type: "E", dx: 0, dy: 1, x: 0, y: 146, anchor: "middle" },
  { type: "M", dx: -1, dy: 0, x: -132, y: -4, anchor: "end" },
];

function star([s, t, e, m]: number[], k = 14) {
  return `M0 ${-s}Q${k} ${-k} ${t} 0Q${k} ${k} 0 ${e}Q${-k} ${k} ${-m} 0Q${-k} ${-k} 0 ${-s}Z`;
}

/** Estrella del logo con una punta por área: mide lo que coincidió cada una. Sin puntaje, todas iguales. */
export function StemStar({ score, className }: { score?: Score; className?: string }) {
  const { t } = useI18n();
  const total = score ? TIPS.reduce((n, a) => n + score[a.type], 0) : 0;
  const top = score ? topTypes(score) : [];
  const max = top.length ? score![top[0]] : 1;
  const radii = TIPS.map((a) => (score ? 24 + 96 * (score[a.type] / max) : 120));
  const label = TIPS.map((a) => t(`site.area.${AREA[a.type]}`) + (score ? ` ${score[a.type]}/${total}` : "")).join(", ");

  return (
    <svg viewBox="-250 -185 500 370" role="img" aria-label={label} className={className}>
      <path d="M0 -120V120M-120 0H120" strokeWidth={1.5} strokeDasharray="2 7" strokeLinecap="round" className="stroke-girly-purple" />
      {score && <path d={star([120, 120, 120, 120])} fill="none" strokeWidth={1.5} className="stroke-girly-purple/60" />}
      <path d={star(radii)} className="star-grow fill-hot-pink" />
      {TIPS.map((a, i) => (
        <g key={a.type}>
          <circle cx={a.dx * radii[i]} cy={a.dy * radii[i]} r={5} className="star-grow fill-cream" />
          <text x={a.x} y={a.y + (score || a.dx === 0 ? 0 : 10)} textAnchor={a.anchor} className={`fill-cream text-[19px] ${top.includes(a.type) || !score ? "font-bold" : "font-medium"}`}>
            {t(`site.area.${AREA[a.type]}`)}
          </text>
          {score && (
            <text x={a.x} y={a.y + 20} textAnchor={a.anchor} className="fill-lilac text-[16px]">{t("site.quiz.countOf", { n: score[a.type], total })}</text>
          )}
        </g>
      ))}
    </svg>
  );
}
