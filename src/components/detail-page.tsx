"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Card, Container, starPath } from "@/components/ds";
import { cn } from "@/lib/utils";

/** Marco compartido por el detalle de eventos y el de proyectos. */
export function DetailPage({
  back, menu, tags, tile, title, lead, image, imageIsPhoto, aside, children,
}: {
  back: { href: string; label: string };
  menu?: ReactNode;
  tags: ReactNode;
  tile?: ReactNode;
  title: string;
  lead?: string;
  image: string;
  imageIsPhoto: boolean;
  aside: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-[80vh] bg-cream pb-14">
      <div className="bg-dark-purple pb-24 pt-4 text-cream sm:pb-28">
        <Container>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <Link href={back.href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-lilac hover:text-cream hover:underline">
              <ArrowLeft size={18} aria-hidden /> {back.label}
            </Link>
            {menu}
          </div>
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-[1fr_440px] lg:gap-14">
            <div className="flex min-w-0 items-start gap-4 sm:gap-6">
              {tile}
              <div className="min-w-0">
                <div className="flex flex-wrap gap-2">{tags}</div>
                <h1 className="mt-3 break-words text-3xl font-bold leading-tight text-cream sm:text-5xl">{title}</h1>
                {lead && <p className="mt-4 text-lg text-lilac first-letter:uppercase sm:text-xl">{lead}</p>}
              </div>
            </div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] bg-lilac lg:aspect-[16/10]">
              <Image src={image} alt="" fill priority unoptimized={image.startsWith("http")} sizes="(min-width: 1024px) 440px, 100vw"
                className={cn("object-cover", !imageIsPhoto && "object-[50%_32%]")} />
            </div>
          </div>
        </Container>
      </div>
      <Container className="relative -mt-16 grid items-start gap-6 lg:grid-cols-[1fr_400px]">
        <Card className="lg:sticky lg:top-24 lg:order-2">{aside}</Card>
        <Card className="min-w-0 space-y-8 sm:p-8">{children}</Card>
      </Container>
    </main>
  );
}

export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-2xl font-bold text-dark-purple">{title}</h2>
      {children}
    </section>
  );
}

export function Facts({ items }: { items: { Icon: LucideIcon; label: string; value: string | null | undefined }[] }) {
  return (
    <dl className="space-y-4">
      {items.filter((f) => f.value).map(({ Icon, label, value }) => (
        <div key={label} className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lilac text-strong-purple"><Icon size={20} aria-hidden /></span>
          <div className="min-w-0">
            <dt className="text-sm leading-tight text-ink-soft">{label}</dt>
            <dd className="break-words font-semibold text-dark-purple first-letter:uppercase">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/** Cada lugar es una estrella: encendida si está ocupada. Con cupos grandes se usa una barra. */
export function Spots({ taken, total, label }: { taken: number; total: number | null; label: string }) {
  return (
    <div>
      {total != null && (total <= 30 ? (
        <div className="mb-2 flex flex-wrap gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <svg key={i} viewBox="0 0 24 24" className="h-6 w-6">
              <path d={starPath(12, 12, 11)} strokeWidth={1.5} className={i < taken ? "fill-hot-pink stroke-hot-pink" : "fill-lilac-soft stroke-girly-purple"} />
            </svg>
          ))}
        </div>
      ) : (
        <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-lilac" aria-hidden>
          <div className="h-full rounded-full bg-hot-pink" style={{ width: `${Math.min((taken / total) * 100, 100)}%` }} />
        </div>
      ))}
      <p className="font-semibold text-dark-purple">{label}</p>
    </div>
  );
}
