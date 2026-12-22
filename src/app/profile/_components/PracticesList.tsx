"use client";

import { Card } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { formatDateOnly, type PracticeItem } from "./types";

export default function PracticesList({ practicas }: { practicas: PracticeItem[] }) {
  const { t } = useI18n();
  return (
    <Card>
      <h2 className="text-xl font-bold text-dark-purple">{t("profile.practices")}</h2>
      {practicas.length === 0 ? <p className="mt-3 text-ink-soft">{t("profile.noPractices")}</p> : (
        <ul className="mt-4 space-y-4">
          {practicas.map((p) => (
            <li key={p.id} className="border-l-2 border-girly-purple pl-4">
              <p className="font-semibold text-dark-purple">{p.empresa}</p>
              <p className="text-dark-purple">{p.area}</p>
              <p className="text-sm text-ink-soft">{formatDateOnly(p.fechaInicio)} – {p.fechaFin ? formatDateOnly(p.fechaFin) : t("profile.inProgress")}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
