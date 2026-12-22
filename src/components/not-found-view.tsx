"use client";

import Link from "next/link";
import { button, starPath } from "@/components/ds";
import { useI18n } from "@/lib/i18n";

type Point = [number, number];
const FOUR: Point[] = [[150, 30], [40, 195], [150, 195], [212, 195], [150, 275]];
const ZERO: Point[] = [[380, 28], [312, 78], [298, 152], [318, 228], [380, 276], [442, 228], [462, 152]];

function Stars({ points }: { points: Point[] }) {
  return points.map(([x, y], i) => (
    <path key={`${x}-${y}`} d={starPath(x, y, i % 2 ? 14 : 19)} className="star-twinkle fill-cream" style={{ animationDelay: `${((x + y) % 9) * 0.35}s` }} />
  ));
}

function Four({ dx }: { dx: number }) {
  const p = FOUR.map(([x, y]): Point => [x + dx, y]);
  const line = (a: Point, b: Point) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  return (
    <>
      <path d={line(p[0], p[1]) + line(p[1], p[3]) + line(p[0], p[4])} strokeWidth={2.5} strokeLinecap="round" className="stroke-light-pink" />
      <Stars points={p} />
    </>
  );
}

/** 404 dibujado como constelación: al cero le falta una estrella, que cayó abajo. */
export function NotFoundView({ title }: { title?: string }) {
  const { t } = useI18n();
  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-dark-purple px-5 py-16 text-center">
      <svg viewBox="10 0 742 360" fill="none" role="img" aria-label="404" className="w-full max-w-[760px]">
        <Four dx={0} />
        <polyline points={ZERO.map((p) => p.join(",")).join(" ")} strokeWidth={2.5} strokeLinejoin="round" className="stroke-light-pink" />
        <path d="M462 152L448 78L380 28" strokeWidth={2} strokeDasharray="5 8" className="stroke-girly-purple" />
        <path d={starPath(448, 78, 19)} strokeWidth={2} strokeDasharray="4 4" className="fill-dark-purple stroke-girly-purple" />
        <Stars points={ZERO} />
        <Four dx={510} />
        <path d="M462 104Q520 200 506 306" strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" className="stroke-hot-pink" />
        <path d={starPath(504, 326, 26)} className="star-fall fill-hot-pink" />
      </svg>
      <h1 className="mt-6 text-3xl font-bold text-cream sm:text-4xl">{title ?? t("site.notFound.title")}</h1>
      <p className="mt-4 max-w-xl text-lg text-lilac">{t("site.notFound.text")}</p>
      <div className="mt-8 flex w-full max-w-sm flex-col justify-center gap-3 sm:max-w-none sm:flex-row">
        <Link href="/home" className={button("highlight")}>{t("site.notFound.home")}</Link>
        <Link href="/map" className={button("onDark")}>{t("site.notFound.map")}</Link>
      </div>
    </main>
  );
}
