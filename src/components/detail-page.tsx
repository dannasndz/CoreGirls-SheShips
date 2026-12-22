"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Card, Container } from "@/components/ds";
import { cn } from "@/lib/utils";

/** Marco compartido por el detalle de eventos y el de proyectos. */
export function DetailPage({
  back, menu, tile, title, meta, chips, badge, image, imageIsPhoto, aside, children,
}: {
  back: { href: string; label: string };
  menu?: ReactNode;
  tile?: ReactNode;
  title: string;
  /** Lo esencial en una línea, cada dato con su ícono. */
  meta: { Icon: LucideIcon; text: string | null | undefined }[];
  chips?: ReactNode;
  /** Estado, sobre la esquina de la imagen. */
  badge?: ReactNode;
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
                <h1 className="break-words text-3xl font-bold leading-tight text-cream sm:text-5xl">{title}</h1>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-lg text-lilac">
                  {meta.filter((m) => m.text).map(({ Icon, text }) => (
                    <li key={text} className="flex items-center gap-2"><Icon size={20} className="shrink-0 text-light-pink" aria-hidden /> <span className="first-letter:uppercase">{text}</span></li>
                  ))}
                </ul>
                {chips && <div className="mt-5 flex flex-wrap gap-2">{chips}</div>}
              </div>
            </div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] bg-lilac lg:aspect-[16/10]">
              <Image src={image} alt="" fill priority unoptimized={image.startsWith("http")} sizes="(min-width: 1024px) 440px, 100vw"
                className={cn("object-cover", !imageIsPhoto && "object-[50%_32%]")} />
              {badge && <div className="absolute left-4 top-4 flex">{badge}</div>}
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

/** Lugares ocupados del cupo, en una barra delgada. */
export function Spots({ taken, total, label }: { taken: number; total: number | null; label: string }) {
  return (
    <div>
      <p className="font-semibold text-dark-purple">{label}</p>
      {total != null && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-lilac" aria-hidden>
          <div className="h-full rounded-full bg-hot-pink" style={{ width: `${Math.min((taken / total) * 100, 100)}%` }} />
        </div>
      )}
    </div>
  );
}
