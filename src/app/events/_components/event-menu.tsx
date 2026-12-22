"use client";

import { useEffect, useRef, useState } from "react";
import { Ban, MoreHorizontal, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { EventData } from "@/app/community/_components/helpers";
import { useI18n } from "@/lib/i18n";

export function EventMenu({
  event,
  onEdit,
  onCancel,
  onDelete,
  cancelling,
}: {
  event: EventData;
  onEdit: (event: EventData) => void;
  onCancel: (eventId: string) => void;
  onDelete: (eventId: string) => void;
  cancelling: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const item =
    "flex w-full items-center gap-2 px-3 py-2 text-sm text-left transition hover:bg-light-pink/30";

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="p-2.5 rounded-full text-strong-purple hover:text-girly-purple hover:bg-light-pink/30 transition"
        aria-label={t("post.options")}
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 z-30 w-44 rounded-xl border border-line bg-white shadow-lg overflow-hidden">
          <button
            type="button"
            className={item}
            onClick={() => {
              setOpen(false);
              onEdit(event);
            }}
          >
            <Pencil size={14} />
            {t("events.editEvent")}
          </button>
          <button
            type="button"
            className={`${item} ${
              event.estado === "CANCELADO" ? "text-green-600" : "text-cute-orange"
            }`}
            disabled={cancelling}
            onClick={() => {
              setOpen(false);
              onCancel(event.id);
            }}
          >
            {event.estado === "CANCELADO" ? (
              <>
                <RotateCcw size={14} />
                {t("events.reactivateEvent")}
              </>
            ) : (
              <>
                <Ban size={14} />
                {t("events.cancelEvent")}
              </>
            )}
          </button>
          <button
            type="button"
            className={`${item} text-red-600`}
            onClick={() => {
              setOpen(false);
              onDelete(event.id);
            }}
          >
            <Trash2 size={14} />
            {t("events.deleteEvent")}
          </button>
        </div>
      )}
    </div>
  );
}
