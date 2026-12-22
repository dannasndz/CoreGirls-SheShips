"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { button, Card, Field, inputClass, Notice, Tag } from "@/components/ds";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { api } from "@/lib/api-client";
import { AREAS, CAMPUSES, type Referente } from "@/lib/referentes";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const EMPTY = { id: "", nombre: "", campus: "", areaSTEM: "", sector: "", descripcion: "" };

export default function AdminReferentesPage() {
  const { t } = useI18n();
  const [list, setList] = useState<Referente[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [removing, setRemoving] = useState<Referente | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    api<Referente[]>("/api/referentes").then((r) => {
      setFailed(!r.ok);
      if (r.data) setList(r.data);
    });
  }, []);
  useEffect(load, [load]);

  const run = async (url: string, method: string, body?: unknown) => {
    setBusy(true);
    const res = await api(url, method, body);
    setBusy(false);
    setError(!res.ok);
    if (res.ok) { setForm(null); load(); }
    setRemoving(null);
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form) run(form.id ? `/api/admin/referentes/${form.id}` : "/api/admin/referentes", form.id ? "PUT" : "POST", form);
  };
  const bind = (key: keyof typeof EMPTY) => ({
    id: key, value: form?.[key] ?? "", className: inputClass,
    onChange: (e: { target: { value: string } }) => setForm((f) => f && { ...f, [key]: e.target.value }),
  });

  return (
    <div className={cn("grid items-start gap-8", form && "xl:grid-cols-[1fr_420px]")}>
      <div className="min-w-0">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-dark-purple sm:text-4xl">{t("site.admin.refTitle")}</h1>
            <p className="mt-2 text-lg text-ink-soft">{t("site.admin.refText")}</p>
          </div>
          <button onClick={() => { setForm(EMPTY); setError(false); }} className={button("primary")}><Plus size={18} aria-hidden /> {t("site.admin.addRef")}</button>
        </div>
        {error && !form && <p role="alert" className="mb-4 font-semibold text-danger">{t("site.common.actionError")}</p>}
        {failed ? (
          <Notice action={<button onClick={load} className={button("secondary")}>{t("site.common.retry")}</button>}>{t("site.common.loadError")}</Notice>
        ) : !list ? <p className="text-ink-soft">{t("site.common.loading")}</p>
          : list.length === 0 ? <Notice>{t("site.admin.noRefs")}</Notice> : (
          <ul className="space-y-3">
            {list.map((r) => (
              <li key={r.id} className={cn("flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4", r.manual && "border-dashed")}>
                <UserAvatar user={{ id: r.id, username: r.nombre, avatarUrl: r.fotoUrl }} size={48} linked={false} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-dark-purple">{r.nombre}</p>
                  <p className="text-sm text-ink-soft">{[r.areaSTEM && t(`site.area.${r.areaSTEM}`), t(`site.campus.${r.campus}`)].filter(Boolean).join(", ")}</p>
                </div>
                <Tag tone={r.manual ? "lilac" : "ok"}>{r.manual ? t("site.admin.manual") : t("site.admin.withAccount")}</Tag>
                {r.manual && (
                  <div className="flex">
                    <button aria-label={`${t("site.admin.edit")}: ${r.nombre}`} className="rounded-full p-3 text-strong-purple hover:bg-lilac-soft"
                      onClick={() => { setError(false); setForm({ id: r.id, nombre: r.nombre, campus: r.campus, areaSTEM: r.areaSTEM ?? "", sector: r.sector ?? "", descripcion: r.descripcion ?? "" }); }}><Pencil size={18} /></button>
                    <button aria-label={`${t("site.admin.remove")}: ${r.nombre}`} className="rounded-full p-3 text-danger hover:bg-danger/5" onClick={() => setRemoving(r)}><Trash2 size={18} /></button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {form && (
        <Card className="order-first xl:sticky xl:top-12 xl:order-none">
          <h2 className="text-2xl font-bold text-dark-purple">{form.id ? t("site.admin.editRef") : t("site.admin.addRef")}</h2>
          <p className="mb-5 mt-1 text-sm text-ink-soft">{t("site.admin.consent")}</p>
          <form onSubmit={save} className="space-y-4">
            <Field id="nombre" label={t("site.auth.fullName")}><input {...bind("nombre")} required maxLength={120} autoFocus /></Field>
            <Field id="campus" label={t("site.auth.campus")}>
              <select {...bind("campus")} required><option value="">{t("site.auth.choose")}</option>{CAMPUSES.map((c) => <option key={c} value={c}>{t(`site.campus.${c}`)}</option>)}</select>
            </Field>
            <Field id="areaSTEM" label={t("site.auth.area")}>
              <select {...bind("areaSTEM")} required><option value="">{t("site.auth.choose")}</option>{AREAS.map((a) => <option key={a} value={a}>{t(`site.area.${a}`)}</option>)}</select>
            </Field>
            <Field id="sector" label={t("site.auth.sector")} hint={t("site.auth.optional")}><input {...bind("sector")} maxLength={120} /></Field>
            <Field id="descripcion" label={t("site.admin.description")} hint={t("site.auth.optional")}><textarea {...bind("descripcion")} rows={3} maxLength={600} /></Field>
            {error && <p role="alert" className="text-sm font-semibold text-danger">{t("site.common.actionError")}</p>}
            <div className="flex gap-3">
              <button type="submit" disabled={busy} className={button("primary", "flex-1")}>{busy ? t("site.admin.saving") : t("site.admin.save")}</button>
              <button type="button" onClick={() => setForm(null)} className={button("ghost")}>{t("site.admin.cancel")}</button>
            </div>
          </form>
        </Card>
      )}
      <ConfirmDialog open={removing !== null} message={t("site.admin.confirmRemove", { name: removing?.nombre ?? "" })} confirmLabel={t("site.admin.remove")}
        busy={busy} onConfirm={() => removing && run(`/api/admin/referentes/${removing.id}`, "DELETE")} onCancel={() => setRemoving(null)} />
    </div>
  );
}
