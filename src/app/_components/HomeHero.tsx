"use client";

import Link from "next/link";
import { button, Container } from "@/components/ds";
import { StarSky } from "@/components/star-sky";
import { useI18n } from "@/lib/i18n";
import { HeroMap } from "./HeroMap";

export function HomeHero({ guest }: { guest: boolean }) {
  const { t } = useI18n();
  return (
    <section className="relative isolate overflow-hidden bg-dark-purple text-cream">
      <StarSky className="absolute inset-0 -z-10 h-full w-full" />
      <Container className="pb-10 lg:flex lg:min-h-[min(calc(100vh-4rem),860px)] lg:items-center lg:pb-0">
        <div className="relative z-10 pt-12 sm:pt-16 lg:w-1/2 lg:py-14">
          <h1 className="hero-rise text-balance text-[clamp(2.75rem,5.6vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.03em] text-cream">{t("site.home.title")}</h1>
          <p className="hero-rise mt-6 max-w-xl text-xl text-lilac [animation-delay:120ms] sm:text-2xl sm:leading-snug">{t("site.home.subtitle")}</p>
          <div className="hero-rise mt-9 flex flex-wrap gap-3 [animation-delay:240ms]">
            <Link href="/map" className={button("highlight", "min-h-14 px-8 text-lg")}>{t("site.home.explore")}</Link>
            {guest && <Link href="/register" className={button("onDark", "min-h-14 px-8 text-lg")}>{t("site.nav.signup")}</Link>}
          </div>
        </div>
        {/* En computadora el sur del estado se sale por abajo; el ancho depende también de la altura para que San Quintín siempre se vea. */}
        <HeroMap className="ml-auto mt-10 w-[calc(100%-5.5rem)] max-w-[560px] sm:mr-8 lg:absolute lg:right-[max(0.5rem,calc(50%-44rem))] lg:top-6 lg:mr-0 lg:mt-0 lg:w-[clamp(22rem,calc(100vh-7.5rem),min(52vw,44rem))] lg:max-w-none" />
      </Container>
    </section>
  );
}
