"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, ExternalLink, MapPin, Users, Video } from "lucide-react";
import { button, Card, Container, Notice } from "@/components/ds";
import { eventImage, modalityKey, spotsLeft } from "@/components/event-card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { NotFoundView } from "@/components/not-found-view";
import { CreateEventModal } from "@/app/community/_components/create-event-modal";
import { UserAvatar, type AvatarUser } from "@/app/community/_components/user-avatar";
import { formatEventDate, type EventData } from "@/app/community/_components/helpers";
import { api } from "@/lib/api-client";
import { isCancelled, isPast } from "@/lib/events-filter";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EventMenu } from "../_components/event-menu";
import { useAttend } from "../_components/use-attend";

type EventDetail = EventData & { attendees: { id: string; user: AvatarUser }[] };

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, locale } = useI18n();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [problem, setProblem] = useState<"missing" | "failed" | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(false);

  const load = useCallback(() => {
    api<EventDetail>(`/api/events/${id}`).then((r) => {
      setProblem(r.ok ? null : r.status === 404 ? "missing" : "failed");
      if (r.data) setEvent(r.data);
    });
  }, [id]);
  useEffect(load, [load, status]);
  const { attend, busyId, error } = useAttend(load);

  if (problem === "missing") return <NotFoundView title={t("site.events.notFound")} />;
  if (!event) {
    return (
      <main className="min-h-[70vh] bg-cream py-12">
        <Container>
          {problem ? (
            <Notice action={<button onClick={load} className={button("secondary")}>{t("site.common.retry")}</button>}>{t("site.common.loadError")}</Notice>
          ) : <p className="text-ink-soft">{t("site.common.loading")}</p>}
        </Container>
      </main>
    );
  }

  const image = eventImage(event);
  const left = spotsLeft(event);
  const n = event._count.attendees;
  const mine = session?.user?.id === event.createdBy.id;
  const closed = isCancelled(event) ? t("site.events.isCancelled") : isPast(event) ? t("site.events.isPast") : null;
  const facts = [
    { Icon: CalendarDays, text: formatEventDate(event.date, locale) },
    { Icon: Clock, text: event.hour },
    { Icon: MapPin, text: event.location || (event.modality === "remote" ? t("site.events.linkAfter") : "") },
    { Icon: Users, text: t(modalityKey(event.modality)) },
  ].filter((f) => f.text);

  const change = async (method: "POST" | "DELETE") => {
    setBusy(true);
    const res = await api(method === "POST" ? `/api/events/${id}/cancel` : `/api/events/${id}`, method);
    setBusy(false);
    setConfirming(false);
    setActionError(!res.ok);
    if (res.ok && method === "DELETE") router.push("/events");
    else load();
  };

  return (
    <main className="min-h-[80vh] bg-cream py-8 sm:py-10">
      <Container>
        <div className="mb-4 flex items-center justify-between">
          <Link href="/events" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-strong-purple hover:underline">
            <ArrowLeft size={16} aria-hidden /> {t("site.events.back")}
          </Link>
          {mine && <EventMenu event={event} onEdit={() => setEditing(true)} onCancel={() => change("POST")} onDelete={() => setConfirming(true)} cancelling={busy} />}
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px] lg:grid-rows-[auto_1fr]">
          <article className="min-w-0">
            <div className="relative aspect-[16/8] overflow-hidden rounded-[20px] bg-lilac">
              <Image src={image} alt="" fill priority unoptimized={image.startsWith("http")} sizes="(min-width: 1024px) 800px, 100vw"
                className={cn("object-cover", !event.imageUrl && "object-[50%_32%]")} />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-dark-purple sm:text-4xl">{event.title}</h1>
            <p className="mt-3 whitespace-pre-line break-words text-lg text-dark-purple">{event.description}</p>
            {event.externalLink && (
              <a href={event.externalLink} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-strong-purple hover:underline">
                {t("site.events.moreInfo")} <ExternalLink size={16} aria-hidden />
              </a>
            )}
          </article>

          <Card className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ul className="space-y-3">
              {facts.map(({ Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-dark-purple">
                  <Icon size={20} className="mt-0.5 shrink-0 text-strong-purple" aria-hidden /> <span className="first-letter:uppercase">{text}</span>
                </li>
              ))}
            </ul>
            {!closed && (
              <div className="mt-5">
                {event.participantsLimit != null && (
                  <div className="mb-2 h-2 overflow-hidden rounded-full bg-lilac" aria-hidden>
                    <div className="h-full bg-strong-purple" style={{ width: `${Math.min((n / event.participantsLimit) * 100, 100)}%` }} />
                  </div>
                )}
                <p className={cn("text-sm font-semibold", left === 0 ? "text-ink-soft" : "text-ok")}>
                  {left === null ? t("site.events.open") : left === 0 ? t("site.events.full") : t("site.events.spotsOf", { n: left, total: event.participantsLimit! })}
                </p>
              </div>
            )}
            <div className="mt-5 space-y-3">
              {closed ? <p className={cn("font-semibold", isCancelled(event) ? "text-danger" : "text-ink-soft")}>{closed}</p>
                : mine ? <p className="font-semibold text-strong-purple">{t("site.events.yours")}</p>
                : event.attendingByMe ? (
                  <p className="flex items-center gap-2 rounded-xl bg-lilac p-3 font-semibold text-strong-purple"><CheckCircle2 size={20} aria-hidden /> {t("site.events.reserved")}</p>
                ) : (
                  <button onClick={() => attend(id)} disabled={busyId === id || left === 0} className={button("primary", "w-full")}>
                    {session ? t("site.events.signUp") : t("site.events.loginToSignUp")}
                  </button>
                )}
              {!closed && event.meetingLink && (
                <a href={event.meetingLink} target="_blank" rel="noopener noreferrer" className={button("primary", "w-full")}><Video size={18} aria-hidden /> {t("site.events.joinLink")}</a>
              )}
              {!closed && event.attendingByMe && (
                <button onClick={() => attend(id)} disabled={busyId === id} className={button("secondary", "w-full")}>{t("site.events.cancelSpot")}</button>
              )}
              {(error || actionError) && <p role="alert" className="text-sm font-semibold text-danger">{t("site.common.actionError")}</p>}
            </div>
          </Card>

          <section className="min-w-0">
            <h2 className="text-xl font-bold text-dark-purple">{t("site.events.organizer")}</h2>
            <div className="mt-3 flex items-center gap-3">
              <UserAvatar user={event.createdBy} size={48} linked={Boolean(session)} />
              <span className="font-semibold text-dark-purple">{event.organizerName}</span>
            </div>

            <h2 className="mt-8 text-xl font-bold text-dark-purple">
              {n === 1 ? t("site.events.registeredOne") : t("site.events.registeredCount", { n })}
            </h2>
            {n === 0 ? <p className="mt-2 text-ink-soft">{t("site.events.noneYet")}</p> : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {event.attendees.slice(0, 8).map((a) => <UserAvatar key={a.id} user={a.user} size={44} />)}
                {event.attendees.length > 8 && <span className="text-sm font-semibold text-strong-purple">{t("site.events.more", { n: n - 8 })}</span>}
              </div>
            )}
          </section>
        </div>
      </Container>

      <CreateEventModal open={editing} onClose={() => setEditing(false)} onSaved={load} editEvent={event}
        currentUsername={session?.user?.name ?? ""} currentUserId={session?.user?.id ?? ""} />
      <ConfirmDialog open={confirming} title={t("events.deleteEvent")} message={t("events.confirmDelete")} confirmLabel={t("events.deleteEvent")}
        busy={busy} onConfirm={() => change("DELETE")} onCancel={() => setConfirming(false)} />
    </main>
  );
}
