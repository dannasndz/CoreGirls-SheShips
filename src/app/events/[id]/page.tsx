"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CalendarDays, CheckCircle2, Clock, ExternalLink, MapPin, Users, Video } from "lucide-react";
import { button, Tag } from "@/components/ds";
import { DetailPage, DetailSection, Facts, Spots } from "@/components/detail-page";
import { eventImage, modalityKey, spotsLeft } from "@/components/event-card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { NotFoundView } from "@/components/not-found-view";
import { CreateEventModal } from "@/app/community/_components/create-event-modal";
import { UserAvatar, type AvatarUser } from "@/app/community/_components/user-avatar";
import { formatEventDate, type EventData } from "@/app/community/_components/helpers";
import { api } from "@/lib/api-client";
import { isCancelled, isPast } from "@/lib/events-filter";
import { DetailSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EventMenu } from "../_components/event-menu";
import { useAttend } from "../_components/use-attend";

type EventDetail = EventData & { attendees: { id: string; user: AvatarUser }[] };

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, locale } = useI18n();
  const showError = useErrorDialog();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [problem, setProblem] = useState<"missing" | "failed" | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<EventDetail>(`/api/events/${id}`).then((r) => {
      setProblem(r.ok ? null : r.status === 404 ? "missing" : "failed");
      if (r.data) setEvent(r.data);
    });
  }, [id]);
  useEffect(load, [load, status]);
  const { attend, busyId } = useAttend(load);

  if (problem === "missing") return <NotFoundView title={t("site.events.notFound")} />;
  if (!event) return problem ? <LoadError page onRetry={() => { setProblem(null); load(); }} /> : <DetailSkeleton />;

  const left = spotsLeft(event);
  const n = event._count.attendees;
  const mine = session?.user?.id === event.createdBy.id;
  const closed = isCancelled(event) ? t("site.events.isCancelled") : isPast(event) ? t("site.events.isPast") : null;
  const place = event.location || (event.modality === "remote" && !event.meetingLink ? t("site.events.linkAfter") : "");
  const [day, month] = [Number(event.date.slice(8, 10)), new Date(`${event.date.slice(0, 10)}T12:00:00`).toLocaleDateString(locale, { month: "short" })];

  const change = async (method: "POST" | "DELETE") => {
    setBusy(true);
    const res = await api(method === "POST" ? `/api/events/${id}/cancel` : `/api/events/${id}`, method);
    setBusy(false);
    setConfirming(false);
    if (!res.ok) showError(res, () => change(method));
    if (res.ok && method === "DELETE") router.push("/events");
    else load();
  };

  return (
    <>
      <DetailPage
        back={{ href: "/events", label: t("site.events.back") }}
        menu={mine && <EventMenu event={event} onEdit={() => setEditing(true)} onCancel={() => change("POST")} onDelete={() => setConfirming(true)} cancelling={busy} />}
        tile={
          <div className="shrink-0 rounded-[20px] bg-cream px-4 py-3 text-center text-dark-purple sm:px-6 sm:py-4" aria-hidden>
            <p className="font-heading text-4xl font-bold leading-none sm:text-5xl">{day}</p>
            <p className="mt-1 font-semibold uppercase text-strong-purple">{month}</p>
          </div>
        }
        title={event.title}
        meta={[{ Icon: Clock, text: event.hour }, { Icon: MapPin, text: event.location }, { Icon: Users, text: t(modalityKey(event.modality)) }]}
        badge={isCancelled(event) && <Tag tone="danger" large>{t("site.events.cancelledTag")}</Tag>}
        image={eventImage(event)}
        imageIsPhoto={Boolean(event.imageUrl)}
        aside={
          <>
            {closed ? <p className={cn("text-lg font-semibold", isCancelled(event) ? "text-danger" : "text-ink-soft")}>{closed}</p> : (
              <Spots taken={n} total={event.participantsLimit}
                label={left === null ? t("site.events.open") : left === 0 ? t("site.events.full") : t("site.events.spotsOf", { n: left, total: event.participantsLimit! })} />
            )}
            {!closed && (
              <div className="mt-5 space-y-3">
                {mine ? <p className="rounded-xl bg-lilac p-3 font-semibold text-strong-purple">{t("site.events.yours")}</p>
                  : event.attendingByMe ? (
                    <p className="flex items-center gap-2 rounded-xl bg-lilac p-3 font-semibold text-strong-purple"><CheckCircle2 size={20} aria-hidden /> {t("site.events.reserved")}</p>
                  ) : left !== 0 && (
                    <button onClick={() => attend(id)} disabled={busyId === id} className={button("primary", "w-full")}>
                      {session ? t("site.events.signUp") : t("site.events.loginToSignUp")}
                    </button>
                  )}
                {event.meetingLink && (
                  <a href={event.meetingLink} target="_blank" rel="noopener noreferrer" className={button("primary", "w-full")}><Video size={18} aria-hidden /> {t("site.events.joinLink")}</a>
                )}
                {event.attendingByMe && (
                  <button onClick={() => attend(id)} disabled={busyId === id} className={button("secondary", "w-full")}>{t("site.events.cancelSpot")}</button>
                )}
              </div>
            )}
            <hr className="my-6 border-line" />
            <Facts items={[
              { Icon: CalendarDays, label: t("site.events.date"), value: formatEventDate(event.date, locale) },
              { Icon: Clock, label: t("site.events.hour"), value: event.hour },
              { Icon: MapPin, label: t("site.events.place"), value: place },
              { Icon: Users, label: t("site.events.modality"), value: t(modalityKey(event.modality)) },
            ]} />
          </>
        }
      >
        <DetailSection title={t("site.events.about")}>
          <p className="whitespace-pre-line break-words text-lg text-dark-purple">{event.description}</p>
          {event.externalLink && (
            <a href={event.externalLink} target="_blank" rel="noopener noreferrer" className={button("secondary", "mt-5")}>
              {t("site.events.moreInfo")} <ExternalLink size={16} aria-hidden />
            </a>
          )}
        </DetailSection>
        <DetailSection title={t("site.events.organizer")}>
          <div className="flex items-center gap-3">
            <UserAvatar user={event.createdBy} size={52} linked={Boolean(session)} />
            <span className="text-lg font-semibold text-dark-purple">{event.organizerName}</span>
          </div>
        </DetailSection>
        <DetailSection title={n === 1 ? t("site.events.registeredOne") : t("site.events.registeredCount", { n })}>
          {n === 0 ? <p className="text-ink-soft">{t("site.events.noneYet")}</p>
            : event.attendees.length === 0 ? <p className="text-ink-soft">{t("site.events.loginToSee")}</p> : (
            <div className="flex flex-wrap items-center gap-2">
              {event.attendees.slice(0, 12).map((a) => <UserAvatar key={a.id} user={a.user} size={48} />)}
              {event.attendees.length > 12 && <span className="font-semibold text-strong-purple">{t("site.events.more", { n: n - 12 })}</span>}
            </div>
          )}
        </DetailSection>
      </DetailPage>

      <CreateEventModal open={editing} onClose={() => setEditing(false)} onSaved={load} editEvent={event}
        currentUsername={session?.user?.name ?? ""} currentUserId={session?.user?.id ?? ""} />
      <ConfirmDialog open={confirming} title={t("events.deleteEvent")} message={t("events.confirmDelete")} confirmLabel={t("events.deleteEvent")}
        busy={busy} onConfirm={() => change("DELETE")} onCancel={() => setConfirming(false)} />
    </>
  );
}
