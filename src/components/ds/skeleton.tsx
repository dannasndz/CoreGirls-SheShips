"use client";

import type { ReactNode } from "react";
import { Card, Container } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-lilac motion-reduce:animate-none", className)} />;
}

/** Envuelve los bloques de una carga y la anuncia una sola vez a los lectores de pantalla. */
export function Loading({ children, className }: { children: ReactNode; className?: string }) {
  const { t } = useI18n();
  return <div role="status" className={className}><span className="sr-only">{t("site.common.loading")}</span>{children}</div>;
}

const times = (n: number, render: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => render(i));

function Lines({ n = 3, className }: { n?: number; className?: string }) {
  return <div className={cn("space-y-2", className)}>{times(n, (i) => <Skeleton key={i} className={cn("h-4", i === n - 1 ? "w-2/3" : "w-full")} />)}</div>;
}

export function EventCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <Loading className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {times(count, (i) => (
        <div key={i} className="overflow-hidden rounded-[20px] border border-line bg-white">
          <Skeleton className="aspect-[16/7] rounded-none" />
          <div className="p-5">
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="mt-3 h-4 w-3/5" />
            <Skeleton className="mt-3 h-4 w-2/3" />
            <Skeleton className="mt-2.5 h-4 w-2/5" />
            <div className="flex items-center justify-between pt-5"><Skeleton className="h-4 w-24" /><Skeleton className="h-11 w-32 rounded-full" /></div>
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function ProjectCardsSkeleton({ count = 6, className = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" }: { count?: number; className?: string }) {
  return (
    <Loading className={className}>
      {times(count, (i) => (
        <div key={i} className="rounded-[20px] border border-line bg-white p-5">
          <div className="flex items-center gap-2"><Skeleton className="h-9 w-9 rounded-full" /><Skeleton className="h-4 w-28" /><Skeleton className="ml-auto h-6 w-16 rounded-full" /></div>
          <Skeleton className="mt-4 h-6 w-4/5" />
          <Lines className="mt-3" />
          <Skeleton className="mt-4 h-4 w-1/2" />
          <div className="flex items-center justify-between pt-6"><Skeleton className="h-4 w-24" /><Skeleton className="h-11 w-32 rounded-full" /></div>
        </div>
      ))}
    </Loading>
  );
}

/** Filas con borde: municipios, referentes y cuentas por revisar. */
export function RowsSkeleton({ count = 6, avatar = false }: { count?: number; avatar?: boolean }) {
  return (
    <Loading className="space-y-2">
      {times(count, (i) => (
        <div key={i} className="flex min-h-14 items-center gap-4 rounded-2xl border border-line bg-white p-4">
          {avatar && <Skeleton className="h-12 w-12 shrink-0 rounded-full" />}
          <div className="flex-1"><Skeleton className="h-4 w-1/2" />{avatar && <Skeleton className="mt-2 h-3.5 w-1/3" />}</div>
          <Skeleton className="h-6 w-10 rounded-full" />
        </div>
      ))}
    </Loading>
  );
}

/** Lista corta dentro de una tarjeta o un menú. */
export function ItemsSkeleton({ count = 3, icon = "h-4 w-4", lines = 1 }: { count?: number; icon?: string; lines?: 1 | 2 }) {
  return (
    <Loading className="space-y-3 py-1">
      {times(count, (i) => (
        <div key={i} className="flex items-center gap-3">
          {icon && <Skeleton className={cn("shrink-0", icon)} />}
          <div className="flex-1"><Skeleton className="h-4 w-4/5" />{lines === 2 && <Skeleton className="mt-2 h-3.5 w-1/2" />}</div>
        </div>
      ))}
    </Loading>
  );
}

export function PostsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Loading className="space-y-5">
      {times(count, (i) => (
        <div key={i} className="rounded-[20px] border border-line bg-white p-4 md:p-5">
          <div className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-full" /><div><Skeleton className="h-4 w-32" /><Skeleton className="mt-1.5 h-3 w-16" /></div></div>
          <Skeleton className="mt-4 h-6 w-3/5" />
          <Lines n={2} className="mt-3" />
          <div className="mt-4 flex gap-5"><Skeleton className="h-5 w-10" /><Skeleton className="h-5 w-10" /></div>
        </div>
      ))}
    </Loading>
  );
}

export function GroupCardsSkeleton() {
  return (
    <Loading className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {times(4, (i) => (
        <div key={i} className="rounded-[20px] border border-line bg-white p-5">
          <div className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-full" /><Skeleton className="h-6 w-1/2" /></div>
          <Lines n={2} className="mt-3" />
          <Skeleton className="mt-3 h-3 w-1/3" />
        </div>
      ))}
    </Loading>
  );
}

export function DetailSkeleton() {
  return (
    <main className="min-h-[80vh] bg-cream pb-14">
      <Loading>
        <div className="bg-dark-purple pb-24 pt-4 sm:pb-28">
          <Container>
            <Skeleton className="my-3 h-5 w-36 opacity-25" />
            <div className="mt-4 grid items-center gap-8 lg:grid-cols-[1fr_440px] lg:gap-14">
              <div><Skeleton className="h-6 w-24 opacity-25" /><Skeleton className="mt-4 h-10 w-4/5 opacity-25" /><Skeleton className="mt-4 h-6 w-1/2 opacity-25" /></div>
              <Skeleton className="aspect-[16/9] rounded-[20px] opacity-25 lg:aspect-[16/10]" />
            </div>
          </Container>
        </div>
        <Container className="relative -mt-16 grid items-start gap-6 lg:grid-cols-[1fr_400px]">
          <Card className="lg:order-2">
            <Skeleton className="h-6 w-4/5" /><Skeleton className="mt-3 h-4 w-1/2" /><Skeleton className="mt-5 h-11 rounded-full" />
            <div className="mt-8 space-y-4">{times(4, (i) => <div key={i} className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-xl" /><Skeleton className="h-5 w-3/5" /></div>)}</div>
          </Card>
          <Card className="min-w-0 sm:p-8"><Skeleton className="h-7 w-48" /><Lines n={4} className="mt-5" /><Skeleton className="mt-10 h-7 w-36" /><Skeleton className="mt-4 h-12 w-12 rounded-full" /></Card>
        </Container>
      </Loading>
    </main>
  );
}

export function ProfileSkeleton() {
  return (
    <main className="min-h-[80vh] bg-cream pb-14">
      <div className="h-28 bg-linear-to-r from-strong-purple to-girly-purple sm:h-40" />
      <Container>
        <Loading>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <div className="relative -mt-14 rounded-full border-[6px] border-cream bg-cream sm:-mt-20"><Skeleton className="h-[104px] w-[104px] rounded-full sm:h-[152px] sm:w-[152px]" /></div>
            <div className="min-w-0 flex-1 basis-72 pb-2 pt-3"><Skeleton className="h-9 w-64 max-w-full" /><Skeleton className="mt-3 h-5 w-80 max-w-full" /><Skeleton className="mt-3 h-4 w-56 max-w-full" /></div>
          </div>
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6">{times(2, (i) => <Card key={i}><Skeleton className="h-6 w-40" /><Lines n={4} className="mt-4" /></Card>)}</div>
            <div className="space-y-6">{times(2, (i) => <Card key={i}><Skeleton className="h-6 w-32" /><Lines className="mt-4" /></Card>)}</div>
          </div>
        </Loading>
      </Container>
    </main>
  );
}

function FormFields({ count }: { count: number }) {
  return <div className="space-y-5">{times(count, (i) => <div key={i}><Skeleton className="h-4 w-32" /><Skeleton className="mt-2 h-12 rounded-xl" /></div>)}</div>;
}

export function FormSkeleton({ count = 4 }: { count?: number }) {
  return <Loading><FormFields count={count} /><Skeleton className="mt-6 h-11 rounded-full" /></Loading>;
}

/** Título y formulario de las pantallas de acceso. */
export function AuthSkeleton({ fields = 2 }: { fields?: number }) {
  return <Loading><Skeleton className="mb-8 h-10 w-3/5" /><FormFields count={fields} /><Skeleton className="mt-6 h-11 rounded-full" /></Loading>;
}

export function EditProfileSkeleton() {
  return (
    <main className="min-h-[80vh] bg-cream py-6 lg:py-10">
      <Container>
        <Loading>
          <Skeleton className="h-5 w-36" /><Skeleton className="mt-5 h-10 w-56" />
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8">
            <Card><Skeleton className="h-20 w-20 rounded-full" /><Skeleton className="mt-4 h-6 w-3/4" /><Lines className="mt-4" /></Card>
            <div className="space-y-6">{times(2, (i) => <Card key={i}><Skeleton className="mb-6 h-7 w-52" /><FormFields count={3} /></Card>)}</div>
          </div>
        </Loading>
      </Container>
    </main>
  );
}

export function CommunitySkeleton() {
  return (
    <main className="min-h-[80vh] bg-cream pb-12">
      <div className="flex min-h-[200px] items-center bg-[#fff8f3]">
        <div className="mx-auto w-[calc(100%-2rem)] max-w-2xl rounded-[20px] bg-white p-5 sm:p-6"><Skeleton className="h-8 w-56" /><Skeleton className="mt-3 h-12 rounded-full" /></div>
      </div>
      <Container className="pt-6">
        <div className="mb-6 flex gap-2">{times(3, (i) => <Skeleton key={i} className="h-10 w-28 rounded-full" />)}</div>
        <div className="grid items-start gap-6 lg:grid-cols-[250px_1fr] xl:grid-cols-[250px_1fr_280px]">
          <Card className="hidden lg:block"><Skeleton className="mx-auto h-20 w-20 rounded-full" /><Skeleton className="mx-auto mt-4 h-6 w-32" /><Skeleton className="mx-auto mt-3 h-4 w-20" /></Card>
          <PostsSkeleton />
          <Card className="hidden xl:block"><Skeleton className="h-6 w-40" /><Lines n={5} className="mt-4" /></Card>
        </div>
      </Container>
    </main>
  );
}

export function GroupSkeleton() {
  return (
    <main className="min-h-[80vh] bg-cream py-8">
      <Container className="max-w-5xl">
        <Skeleton className="mb-5 h-5 w-32" />
        <Card className="mb-6"><Skeleton className="h-8 w-1/2" /><Skeleton className="mt-3 h-4 w-3/4" /><Skeleton className="mt-3 h-4 w-40" /></Card>
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_260px]">
          <PostsSkeleton count={2} />
          <Card><Skeleton className="mb-4 h-6 w-32" /><div className="space-y-3">{times(4, (i) => <div key={i} className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-28" /></div>)}</div></Card>
        </div>
      </Container>
    </main>
  );
}

export function QuizResultSkeleton() {
  const dark = "bg-cream/15";
  return (
    <main className="bg-dark-purple">
      <Container className="py-12">
        <Loading className="grid items-center gap-8 lg:min-h-[560px] lg:grid-cols-2">
          <div>
            <Skeleton className={cn("h-6 w-40", dark)} /><Skeleton className={cn("mt-4 h-14 w-4/5", dark)} />
            <Skeleton className={cn("mt-6 h-5 w-full max-w-lg", dark)} /><Skeleton className={cn("mt-2 h-5 w-2/3", dark)} />
            <div className="mt-8 flex gap-3"><Skeleton className={cn("h-11 w-44 rounded-full", dark)} /><Skeleton className={cn("h-11 w-36 rounded-full", dark)} /></div>
          </div>
          <Skeleton className={cn("mx-auto aspect-square w-full max-w-[420px] rounded-full", dark)} />
        </Loading>
      </Container>
    </main>
  );
}

export function CareersSkeleton() {
  return (
    <main className="min-h-screen bg-cream px-4 pb-20 pt-8 sm:px-6 sm:pt-12 md:px-8">
      <Loading>
        <Skeleton className="mx-auto h-14 w-4/5 max-w-2xl" />
        <Skeleton className="mx-auto mb-6 mt-10 h-12 max-w-7xl rounded-full" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
          {times(12, (i) => <Skeleton key={i} className="aspect-square rounded-3xl" />)}
        </div>
      </Loading>
    </main>
  );
}
