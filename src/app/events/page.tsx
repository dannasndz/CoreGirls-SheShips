"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Plus } from "lucide-react";
import { button, chip, Container, inputClass, Notice } from "@/components/ds";
import { EventCard, modalityKey } from "@/components/event-card";
import { CreateEventModal } from "@/app/community/_components/create-event-modal";
import type { EventData } from "@/app/community/_components/helpers";
import { api } from "@/lib/api-client";
import { countActiveFilters, EVENT_MODALITY_FILTERS, EVENT_STATUS_FILTERS, filterEvents, isPast } from "@/lib/events-filter";
import { useI18n } from "@/lib/i18n";
import { useAttend } from "./_components/use-attend";

export default function EventsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { data: session, status: auth } = useSession();
  const [events, setEvents] = useState<EventData[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [modality, setModality] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const load = useCallback(() => {
    api<EventData[]>("/api/events").then((r) => {
      setFailed(!r.ok);
      if (r.data) setEvents(r.data);
    });
  }, []);
  useEffect(load, [load, auth]);
  const { attend, busyId, error } = useAttend(load);

  const filters = { modality, status: status || null, dateFrom, dateTo };
  const found = filterEvents(events ?? [], filters);
  const current = found.filter((e) => !isPast(e));
  const past = found.filter((e) => isPast(e)).reverse();

  const grid = (list: EventData[]) => (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((e) => (
        <EventCard key={e.id} event={e} currentUserId={session?.user?.id} busy={busyId === e.id} onSignUp={() => attend(e.id)} />
      ))}
    </div>
  );

  return (
    <main className="min-h-[80vh] bg-cream py-8 sm:py-12">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold text-dark-purple">{t("site.events.title")}</h1>
          <button className={button("primary")} onClick={() => (session ? setCreating(true) : router.push("/login?next=/events"))}>
            <Plus size={18} aria-hidden /> {t("site.events.create")}
          </button>
        </div>

        <div className="my-8 flex flex-wrap items-end justify-between gap-5">
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-dark-purple">{t("site.events.modality")}</legend>
            <div className="flex flex-wrap gap-2">
              <button aria-pressed={!modality} onClick={() => setModality(null)} className={chip(!modality)}>{t("site.common.all")}</button>
              {EVENT_MODALITY_FILTERS.map((m) => (
                <button key={m} aria-pressed={modality === m} onClick={() => setModality(m)} className={chip(modality === m)}>{t(modalityKey(m))}</button>
              ))}
            </div>
          </fieldset>
          <div className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:grid-cols-3">
            <label className="col-span-2 text-sm font-semibold text-dark-purple sm:col-span-1">
              {t("site.events.status")}
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} mt-1.5 font-normal`}>
                <option value="">{t("site.events.any")}</option>
                {EVENT_STATUS_FILTERS.map((s) => <option key={s} value={s}>{t(`site.events.${s}`)}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold text-dark-purple">
              {t("site.events.from")}
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={`${inputClass} mt-1.5 font-normal`} />
            </label>
            <label className="text-sm font-semibold text-dark-purple">
              {t("site.events.to")}
              <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} className={`${inputClass} mt-1.5 font-normal`} />
            </label>
          </div>
        </div>

        {error && <p role="alert" className="mb-4 font-semibold text-danger">{t("site.common.actionError")}</p>}
        {failed ? (
          <Notice action={<button onClick={load} className={button("secondary")}>{t("site.common.retry")}</button>}>{t("site.common.loadError")}</Notice>
        ) : !events ? (
          <p className="text-ink-soft">{t("site.common.loading")}</p>
        ) : found.length === 0 ? (
          countActiveFilters(filters) > 0 ? (
            <Notice action={
              <button className={button("secondary")} onClick={() => { setModality(null); setStatus(""); setDateFrom(""); setDateTo(""); }}>{t("site.events.clear")}</button>
            }>{t("site.events.empty")}</Notice>
          ) : <Notice>{t("site.home.eventsEmpty")}</Notice>
        ) : (
          <>
            {current.length > 0 && grid(current)}
            {past.length > 0 && (
              <section className="mt-14">
                <h2 className="mb-6 text-2xl font-bold text-dark-purple">{t("site.events.pastTitle")}</h2>
                {grid(past)}
              </section>
            )}
          </>
        )}
      </Container>
      <CreateEventModal open={creating} onClose={() => setCreating(false)} onSaved={load}
        currentUsername={session?.user?.name ?? ""} currentUserId={session?.user?.id ?? ""} />
    </main>
  );
}
