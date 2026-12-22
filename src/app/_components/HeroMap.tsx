"use client";

import Link from "next/link";
import { CAMPUS_POINTS, MUNICIPIOS } from "@/components/bc-map";
import { starPath } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { CAMPUSES, type CampusKey } from "@/lib/referentes";

const LINE: CampusKey[] = ["TIJUANA", "TECATE", "MEXICALI", "ENSENADA", "SAN_FELIPE", "SAN_QUINTIN"];
/** Campus cuyo nombre va a la izquierda, para que no se encimen. */
const LEFT: CampusKey[] = ["TIJUANA", "PLAYAS_DE_ROSARITO", "SAN_QUINTIN"];

/** Mapa de la portada: los campus forman una constelación y cada estrella abre su municipio. */
export function HeroMap({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <svg viewBox="0 -22 552 806" overflow="visible" role="group" aria-label={t("site.map.title")} className={className}>
      {MUNICIPIOS.map((m, i) => (
        <path key={i} d={m.d} transform={`translate(${m.x} ${m.y})`} pathLength={1} strokeWidth={1.5} strokeLinejoin="round" className="hero-draw fill-[#3b1467] stroke-girly-purple" />
      ))}
      <polyline points={LINE.map((c) => CAMPUS_POINTS[c].join(",")).join(" ")} pathLength={1} fill="none" strokeWidth={1.5} strokeLinejoin="round" className="hero-draw stroke-light-pink/70 [animation-delay:900ms]" />
      {CAMPUSES.map((c) => {
        const [x, y] = CAMPUS_POINTS[c];
        const left = LEFT.includes(c);
        return (
          <Link key={c} href={`/map#${c}`} className="group outline-none">
            <circle cx={x} cy={y} r={21} className="fill-transparent group-focus-visible:stroke-light-pink group-focus-visible:stroke-2" />
            <g transform={`translate(${x} ${y})`}>
              <path d={starPath(0, 0, 14)} className="fill-hot-pink transition-transform duration-300 group-hover:scale-150 motion-reduce:transition-none" />
            </g>
            <text x={x + (left ? -18 : 18)} y={y + 5} textAnchor={left ? "end" : "start"} strokeWidth={5} strokeLinejoin="round" className="fill-cream stroke-dark-purple [paint-order:stroke] text-[26px] font-semibold group-hover:underline sm:text-[17px] lg:text-[15px]">{t(`site.campus.${c}`)}</text>
          </Link>
        );
      })}
    </svg>
  );
}
