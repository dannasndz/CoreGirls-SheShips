"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { button, Card, chip, Field, inputClass, Notice } from "@/components/ds";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { formatDate } from "@/app/profile/_components/types";
import { api } from "@/lib/api-client";
import { RowsSkeleton } from "@/components/ds/skeleton";
import { useErrorDialog } from "@/components/error-dialog";
import { LoadError } from "@/components/load-error";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface Account {
  id: string; username: string; fullName: string; email: string; avatarUrl: string | null; userType: string;
  campus: string | null; carrera: string | null; semestre: number | null; sector: string | null; areaSTEM: string | null;
  ocupacion: string | null; rejectionReason: string | null; createdAt: string;
  documentos: { id: string; fileType: string; uploadedAt: string }[];
}

const TABS = [["PENDING", "pending"], ["VERIFIED", "verified"], ["REJECTED", "rejected"]] as const;

export default function AdminAccountsPage() {
  const { t } = useI18n();
  const showError = useErrorDialog();
  const [tab, setTab] = useState<string>("PENDING");
  const [data, setData] = useState<{ tab: string; accounts: Account[]; pending: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ accounts: Account[]; pending: number }>(`/api/admin/accounts?status=${tab}`).then((r) => {
      setFailed(!r.ok);
      if (r.data) setData({ tab, ...r.data });
    });
  }, [tab]);
  useEffect(load, [load]);

  const accounts = data?.tab === tab ? data.accounts : null;
  const selected = accounts?.find((a) => a.id === selectedId);
  const select = (id: string | null) => { setSelectedId(id); setReason(""); setError(""); };

  const decide = async (action: "approve" | "reject") => {
    if (!selected) return;
    if (action === "reject" && !reason.trim()) return setError("site.admin.reasonRequired");
    setBusy(true);
    const res = await api(`/api/admin/accounts/${selected.id}`, "PATCH", { action, reason });
    setBusy(false);
    if (!res.ok) return showError(res, () => decide(action));
    select(null);
    load();
  };

  const facts = selected ? [
    [t("site.admin.type"), [t(`site.userType.${selected.userType}`), selected.semestre && t("site.admin.semester", { n: selected.semestre })].filter(Boolean).join(", ")],
    [t("site.auth.campus"), selected.campus && t(`site.campus.${selected.campus}`)],
    [t("site.auth.career"), selected.carrera],
    [t("site.auth.area"), selected.areaSTEM && t(`site.area.${selected.areaSTEM}`)],
    [t("site.auth.sector"), selected.sector],
    [t("site.auth.occupation"), selected.ocupacion],
    [t("site.auth.reason"), tab === "REJECTED" && selected.rejectionReason],
  ].filter((f): f is [string, string] => Boolean(f[1])) : [];
  const doc = selected?.documentos[0];

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[1fr_400px]">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold text-dark-purple sm:text-4xl">{t("site.admin.accountsTitle")}</h1>
        <p className="mt-2 text-lg text-ink-soft">{t("site.admin.accountsText")}</p>
        <div className="my-6 flex flex-wrap gap-2">
          {TABS.map(([value, key]) => (
            <button key={value} aria-pressed={tab === value} onClick={() => { setTab(value); select(null); }} className={chip(tab === value)}>
              {t(`site.admin.${key}`)}{value === "PENDING" && data ? ` (${data.pending})` : ""}
            </button>
          ))}
        </div>
        {failed ? (
          <LoadError onRetry={() => { setFailed(false); load(); }} />
        ) : !accounts ? <RowsSkeleton avatar />
          : accounts.length === 0 ? <Notice>{t("site.admin.none")}</Notice> : (
          <div className="overflow-x-auto rounded-[20px] border border-line bg-white">
            <table className="w-full text-left">
              <thead className="border-b border-line text-sm text-dark-purple">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t("site.admin.name")}</th>
                  <th className="hidden px-3 py-3 font-semibold sm:table-cell">{t("site.admin.type")}</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">{t("site.auth.campus")}</th>
                  <th className="px-5 py-3 font-semibold">{t("site.admin.sent")}</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => (
                  <tr key={a.id} onClick={() => select(a.id)} className={cn("cursor-pointer border-b border-line last:border-0", a.id === selectedId ? "bg-lilac" : "hover:bg-lilac-soft")}>
                    <td className="px-5 py-3">
                      <button aria-pressed={a.id === selectedId} className="flex items-center gap-3 text-left font-semibold text-dark-purple">
                        <UserAvatar user={{ ...a, username: a.fullName }} size={44} linked={false} /> {a.fullName}
                      </button>
                    </td>
                    <td className="hidden px-3 py-3 sm:table-cell">{t(`site.userType.${a.userType}`)}</td>
                    <td className="hidden px-3 py-3 md:table-cell">{a.campus ? t(`site.campus.${a.campus}`) : ""}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink-soft">{formatDate(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Card className="xl:sticky xl:top-12">
        {!selected ? <p className="py-10 text-center text-ink-soft">{t("site.admin.pick")}</p> : (
          <>
            <div className="flex items-center gap-4">
              <UserAvatar user={{ ...selected, username: selected.fullName }} size={64} linked={false} />
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-dark-purple">{selected.fullName}</h2>
                <p className="break-all text-sm text-ink-soft">{selected.email}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-3">
              {facts.map(([label, value]) => (
                <div key={label}><dt className="text-sm text-ink-soft">{label}</dt><dd className="font-semibold text-dark-purple">{value}</dd></div>
              ))}
            </dl>
            <div className="my-5 rounded-2xl bg-lilac-soft p-5 text-center">
              <FileText className="mx-auto text-strong-purple" size={32} aria-hidden />
              {doc ? (
                <>
                  <p className="mt-2 text-sm text-ink-soft">{doc.fileType.toUpperCase()}, {formatDate(doc.uploadedAt)}</p>
                  <a href={`/api/admin/documents/${doc.id}`} target="_blank" rel="noopener noreferrer" className={button("ghost", "mt-1")}>{t("site.admin.openDoc")}</a>
                </>
              ) : <p className="mt-2 text-ink-soft">{t("site.admin.noDoc")}</p>}
            </div>
            {tab !== "VERIFIED" && <button onClick={() => decide("approve")} disabled={busy} className={button("primary", "w-full")}>{t("site.admin.approve")}</button>}
            {tab !== "REJECTED" && (
              <div className="mt-5 space-y-4">
                <Field id="reason" label={t("site.admin.reason")} hint={t("site.admin.reasonHint")}>
                  <textarea id="reason" rows={2} maxLength={500} aria-describedby="reason-msg" value={reason} onChange={(e) => { setReason(e.target.value); setError(""); }} placeholder={t("site.admin.reasonPlaceholder")} className={inputClass} />
                </Field>
                <button onClick={() => decide("reject")} disabled={busy} className={button("danger", "w-full")}>{t("site.admin.reject")}</button>
              </div>
            )}
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-danger">{t(error)}</p>}
          </>
        )}
      </Card>
    </div>
  );
}
