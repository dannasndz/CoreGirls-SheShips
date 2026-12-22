"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { button } from "@/components/ds";
import { formatEventDate, type EventData } from "@/app/community/_components/helpers";
import { isCancelled, isPast } from "@/lib/events-filter";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const FALLBACK = ["/science-card.png", "/tech-card.png", "/engineer-card.png", "/math-card.png"];

/** Ilustración estable para los eventos sin foto. */
export function eventImage(event: Pick<EventData, "id" | "imageUrl">) {
  if (event.imageUrl) return event.imageUrl;
  let sum = 0;
  for (const c of event.id) sum += c.charCodeAt(0);
  return FALLBACK[sum % FALLBACK.length];
}

export function modalityKey(modality: string) {
  return { "in-person": "events.inPerson", remote: "events.remote", hybrid: "events.hybrid" }[modality] ?? modality;
}

export function spotsLeft(event: EventData) {
  return event.participantsLimit == null ? null : Math.max(event.participantsLimit - event._count.attendees, 0);
}

export function EventCard({
  event, onSignUp, busy, currentUserId, preview = false,
}: {
  event: EventData;
  onSignUp?: (event: EventData) => void;
  busy?: boolean;
  currentUserId?: string;
  preview?: boolean;
}) {
  const { t, locale } = useI18n();
  const left = spotsLeft(event);
  const cancelled = isCancelled(event);
  const past = !preview && isPast(event);
  const mine = event.createdBy.id === currentUserId;
  const canSignUp = onSignUp && !cancelled && !past && !mine && !event.attendingByMe && left !== 0;
  const image = eventImage(event);

  const status = cancelled
    ? { text: t("site.events.cancelledTag"), className: "text-danger" }
    : past
      ? { text: event._count.attendees === 1 ? t("site.events.attendedOne") : t("site.events.attended", { n: event._count.attendees }), className: "text-ink-soft" }
      : event.attendingByMe
        ? { text: t("site.events.registered"), className: "text-strong-purple" }
        : left === 0
          ? { text: t("site.events.full"), className: "text-ink-soft" }
          : { text: left === null ? t("site.events.open") : left === 1 ? t("site.events.spotsOne") : t("site.events.spots", { n: left }), className: "text-ok" };

  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] border border-line bg-white">
      <div className={cn("relative aspect-[16/7] bg-lilac", (cancelled || past) && "opacity-50")}>
        <Image
          src={image} alt="" fill unoptimized={image.startsWith("http")}
          sizes="(min-width: 1024px) 400px, 100vw"
          className={cn("object-cover", !event.imageUrl && "object-[50%_32%]")}
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold leading-snug text-dark-purple">
          {preview ? event.title || t("site.events.previewTitle") : (
            <Link href={`/events/${event.id}`} className="hover:text-strong-purple">{event.title}</Link>
          )}
        </h3>
        <p className="mt-2 text-sm font-semibold text-strong-purple">
          {event.date ? `${formatEventDate(event.date, locale)}${event.hour ? `, ${event.hour}` : ""}` : t("site.events.previewDate")}
        </p>
        <p className="mt-2 flex items-start gap-2 text-sm text-dark-purple">
          <MapPin size={16} className="mt-0.5 shrink-0 text-strong-purple" aria-hidden />
          {event.location || (event.modality === "remote" ? t("site.events.linkAfter") : t("site.events.previewPlace"))}
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-sm text-dark-purple">
          <Users size={16} className="shrink-0 text-strong-purple" aria-hidden />
          {t(modalityKey(event.modality))}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <span className={cn("text-sm font-semibold", status.className)}>{status.text}</span>
          {!preview && (canSignUp ? (
            <button onClick={() => onSignUp(event)} disabled={busy} aria-label={`${t("site.events.signUp")}: ${event.title}`} className={button("primary")}>
              {t("site.events.signUp")}
            </button>
          ) : (
            <Link href={`/events/${event.id}`} aria-label={`${t("site.events.seeDetail")}: ${event.title}`} className={button("secondary")}>
              {t("site.events.seeDetail")}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
