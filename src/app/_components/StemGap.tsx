"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ds";
import { useI18n } from "@/lib/i18n";

/** Porcentaje de mujeres en la matrícula, ciclo 2024-2025. Fuente: IMCO, "Mujeres en STEM: Panorama de México 2026". */
const SHARE = [["all", 54], ["science", 50], ["engineering", 32], ["tech", 24]] as const;
const SOURCE = "https://imco.org.mx/mujeres-en-stem-panorama-de-mexico-2026/";

/** Por qué existe la comunidad: cuántas mujeres estudian STEM en México. */
export function StemGap() {
  const { t } = useI18n();
  const list = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState(false);

  // Las barras crecen cuando la sección aparece en pantalla.
  useEffect(() => {
    if (!list.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(list.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className="bg-lilac-soft py-16 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-balance text-3xl font-bold text-dark-purple sm:text-4xl">{t("site.gap.title")}</h2>
          <p className="mt-4 text-lg text-dark-purple">{t("site.gap.text")}</p>
          <p className="mt-4 text-lg text-dark-purple">{t("site.gap.pay")}</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-dark-purple">{t("site.gap.chart")}</h3>
          <ul ref={list} className="mt-5 grid gap-5">
            {SHARE.map(([key, value], i) => (
              <li key={key}>
                <div className="flex items-baseline justify-between gap-4 text-dark-purple">
                  <span className="font-semibold">{t(`site.gap.${key}`)}</span>
                  <span className="text-2xl font-bold">{value}%</span>
                </div>
                <div aria-hidden className="relative mt-1.5 h-3 rounded-full bg-lilac">
                  <div className="h-full rounded-full bg-strong-purple transition-[width] duration-1000 ease-out motion-reduce:transition-none"
                    style={{ width: seen ? `${value}%` : 0, transitionDelay: `${i * 120}ms` }} />
                  <span className="absolute -inset-y-1 left-1/2 w-0.5 -translate-x-1/2 bg-hot-pink" />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            <span aria-hidden className="mr-2 inline-block h-3.5 w-0.5 bg-hot-pink align-middle" />{t("site.gap.half")}{" "}
            <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="font-semibold text-strong-purple underline underline-offset-2">{t("site.gap.source")}</a>
          </p>
        </div>
      </Container>
    </section>
  );
}
