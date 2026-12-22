"use client";

import { FlaskConical, GraduationCap, MapPin, NotebookPen } from "lucide-react";
import { Tag } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ICONS = { ALUMNA: NotebookPen, ACADEMICA: FlaskConical, EGRESADA: GraduationCap };

export interface HeadlineData {
  userType: string;
  carrera?: string | null;
  areaSTEM?: string | null;
  campus?: string | null;
}

/** Lo que va bajo el nombre: carrera o área, y después tipo de cuenta, campus y estado. */
export function ProfileHeadline({ data, status, small = false }: { data: HeadlineData; status?: string; small?: boolean }) {
  const { t } = useI18n();
  const Icon = ICONS[data.userType as keyof typeof ICONS] ?? GraduationCap;
  const headline = data.areaSTEM ? t(`site.area.${data.areaSTEM}`) : data.carrera;
  return (
    <div>
      {headline && <p className={cn("break-words font-semibold text-dark-purple", small ? "text-base leading-snug" : "text-lg leading-snug sm:text-xl")}>{headline}</p>}
      <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 text-ink-soft", headline && "mt-2", small && "text-sm")}>
        <li className="inline-flex items-center gap-1.5"><Icon size={18} className="shrink-0 text-strong-purple" aria-hidden /> {t(`site.userType.${data.userType}`)}</li>
        {data.campus && <li className="inline-flex items-center gap-1.5"><MapPin size={18} className="shrink-0 text-strong-purple" aria-hidden /> {t("site.profile.campusOf", { campus: t(`site.campus.${data.campus}`) })}</li>}
        {status && <li className="inline-flex"><Tag tone={status === "VERIFIED" ? "ok" : status === "REJECTED" ? "danger" : "lilac"}>{t(`profile.statuses.${status}`)}</Tag></li>}
      </ul>
    </div>
  );
}
