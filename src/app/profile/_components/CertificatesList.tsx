"use client";

import Link from "next/link";
import { Award, ExternalLink } from "lucide-react";
import { Card } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import { formatDate, type CertificateItem } from "./types";

export default function CertificatesList({ certificados, own = false }: { certificados: CertificateItem[]; own?: boolean }) {
  const { t } = useI18n();
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-dark-purple">{t("profile.certificates")}</h2>
        {own && <Link href="/profile/edit#certificates" className="font-semibold text-strong-purple hover:underline">{t("site.profile.addCertificate")}</Link>}
      </div>
      {certificados.length === 0 ? <p className="mt-3 text-ink-soft">{t("profile.noCertificates")}</p> : (
        <ul className="mt-4 space-y-3">
          {certificados.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-lilac-soft px-4 py-3">
              <Award size={22} className="shrink-0 text-strong-purple" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-dark-purple">{c.nombre}</p>
                <p className="text-sm text-ink-soft">{formatDate(c.uploadedAt)}</p>
              </div>
              <a href={c.fileUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t("profile.viewFile")}: ${c.nombre}`}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 font-semibold text-strong-purple hover:underline">
                {t("profile.viewFile")} <ExternalLink size={16} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
