"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Briefcase, CalendarDays, GraduationCap, Mail, MapPin, NotebookPen } from "lucide-react";
import { Card, Container, Tag } from "@/components/ds";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { useI18n } from "@/lib/i18n";
import { formatDateOnly } from "./types";

export interface ProfileViewData {
  id: string;
  username: string;
  userType: string;
  fullName: string;
  avatarUrl: string | null;
  accountStatus?: string;
  email?: string;
  description: string | null;
  interests: string[];
  campus: string | null;
  carrera: string | null;
  semestre?: number | null;
  sector: string | null;
  areaSTEM: string | null;
  materias: string[];
  clubs?: string[];
  ocupacion: string | null;
  ubicacion: string | null;
  fechaIngreso?: string | null;
  fechaEgreso?: string | null;
  fechaIngresoAlumna?: string | null;
  fechaInicioLabor?: string | null;
}

export function ProfileView({ data, own = false, action, children, side }: {
  data: ProfileViewData; own?: boolean; action?: ReactNode; children: ReactNode; side?: ReactNode;
}) {
  const { t } = useI18n();
  const campus = data.campus && t(`site.campus.${data.campus}`);
  const area = data.areaSTEM && t(`site.area.${data.areaSTEM}`);
  const type = t(`site.userType.${data.userType}`);
  const subtitle = [type, area || data.carrera, campus && `campus ${campus}`].filter(Boolean).join(", ");
  const status = data.accountStatus;

  const facts = [
    { Icon: MapPin, label: t("profile.campus"), value: campus },
    { Icon: GraduationCap, label: t("profile.career"), value: data.carrera },
    { Icon: BookOpen, label: t("profile.semester"), value: data.semestre },
    { Icon: NotebookPen, label: t("profile.areaStem"), value: area },
    { Icon: Briefcase, label: t("site.auth.sector"), value: data.sector },
    { Icon: Briefcase, label: t("profile.occupation"), value: data.ocupacion },
    { Icon: MapPin, label: t("profile.location"), value: data.ubicacion },
    { Icon: CalendarDays, label: t("profile.entryDateLabel"), value: formatDateOnly(data.fechaIngresoAlumna ?? data.fechaIngreso) },
    { Icon: CalendarDays, label: t("profile.graduationDate"), value: formatDateOnly(data.fechaEgreso) },
    { Icon: CalendarDays, label: t("profile.laborStart"), value: formatDateOnly(data.fechaInicioLabor) },
    { Icon: Mail, label: t("site.profile.email"), value: own ? data.email : null },
  ].filter((f) => f.value);

  const lists = [
    [t("site.map.subjects"), data.materias], [t("profile.clubs"), data.clubs], [t("profile.interests"), data.interests],
  ].filter((l): l is [string, string[]] => Array.isArray(l[1]) && l[1].length > 0);

  return (
    <main className="min-h-[80vh] bg-cream pb-14">
      <div className="h-28 bg-linear-to-r from-strong-purple to-girly-purple sm:h-40" />
      <Container>
        <header className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <span className="-mt-14 rounded-full border-[6px] border-cream sm:-mt-20">
            <span className="hidden sm:block"><UserAvatar user={{ ...data, username: data.fullName || data.username }} size={152} linked={false} /></span>
            <span className="sm:hidden"><UserAvatar user={{ ...data, username: data.fullName || data.username }} size={104} linked={false} /></span>
          </span>
          <div className="min-w-0 flex-1 basis-72 pb-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-3xl font-bold text-dark-purple sm:text-4xl">{data.fullName || data.username}</h1>
              {status && <Tag tone={status === "VERIFIED" ? "ok" : status === "REJECTED" ? "danger" : "lilac"}>{t(`profile.statuses.${status}`)}</Tag>}
            </div>
            <p className="mt-1 text-lg text-ink-soft">{subtitle}</p>
          </div>
          {action && <div className="flex flex-wrap gap-2 pb-2">{action}</div>}
        </header>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="min-w-0 space-y-6">
            {(data.description || own) && (
              <Card>
                <h2 className="text-xl font-bold text-dark-purple">{t("profile.aboutMe")}</h2>
                <p className={`mt-3 whitespace-pre-line break-words ${data.description ? "text-dark-purple" : "text-ink-soft"}`}>{data.description || t("site.profile.noAbout")}</p>
              </Card>
            )}
            {children}
          </div>
          <aside className="min-w-0 space-y-6">
            <Card>
              <h2 className="text-xl font-bold text-dark-purple">{t("site.profile.data")}</h2>
              <dl className="mt-4 space-y-4">
                {facts.map(({ Icon, label, value }) => (
                  <div key={label} className="flex gap-3">
                    <Icon size={20} className="mt-0.5 shrink-0 text-strong-purple" aria-hidden />
                    <div className="min-w-0"><dt className="text-sm text-ink-soft">{label}</dt><dd className="break-words font-semibold text-dark-purple">{value}</dd></div>
                  </div>
                ))}
              </dl>
            </Card>
            {lists.map(([title, items]) => (
              <Card key={title}>
                <h2 className="text-xl font-bold text-dark-purple">{title}</h2>
                <div className="mt-3 flex flex-wrap gap-2">{items.map((i) => <Tag key={i}>{i}</Tag>)}</div>
              </Card>
            ))}
            {own && data.userType === "ACADEMICA" && status === "VERIFIED" && campus && (
              <div className="rounded-[20px] bg-lilac p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-strong-purple"><MapPin size={20} aria-hidden /> {t("site.profile.onMap")}</h2>
                <p className="mt-2 text-dark-purple">{t("site.profile.onMapText", { campus })}</p>
                <Link href="/map" className="mt-3 inline-block font-semibold text-strong-purple hover:underline">{t("site.profile.seeOnMap")}</Link>
              </div>
            )}
            {side}
          </aside>
        </div>
      </Container>
    </main>
  );
}
