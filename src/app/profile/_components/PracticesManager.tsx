"use client";

import { useState } from "react";
import { Briefcase, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { button, Field, inputClass } from "@/components/ds";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { EditSection, iconButton } from "./EditSection";
import { formatDateOnly, todayISO, type PracticeItem } from "./types";

const EMPTY = { empresa: "", area: "", fechaInicio: "", fechaFin: "" };
type Errors = Partial<Record<keyof typeof EMPTY | "form", string>>;

export default function PracticesManager({ items, onItems }: { items: PracticeItem[]; onItems: (items: PracticeItem[]) => void }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState<string | null>(null); // "new" o el id
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const today = todayISO();

  const open = (p?: PracticeItem) => {
    setErrors({});
    setEditing(p?.id ?? "new");
    setForm(p ? { empresa: p.empresa, area: p.area, fechaInicio: p.fechaInicio.slice(0, 10), fechaFin: p.fechaFin?.slice(0, 10) ?? "" } : EMPTY);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    for (const k of ["empresa", "area", "fechaInicio"] as const) if (!form[k].trim()) found[k] = t("site.auth.err.required");
    for (const k of ["fechaInicio", "fechaFin"] as const) if (form[k] > today) found[k] = t("profile.dateInFuture");
    if (form.fechaFin && !found.fechaFin && form.fechaFin < form.fechaInicio) found.fechaFin = t("profile.endBeforeStart");
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const isNew = editing === "new";
    const res = await api<PracticeItem>(`/api/profile/practices${isNew ? "" : `/${editing}`}`, isNew ? "POST" : "PUT", { ...form, fechaFin: form.fechaFin || null });
    setBusy(false);
    const saved = res.data;
    if (!res.ok || !saved) return setErrors({ form: t("site.profile.edit.saveError") });
    onItems(isNew ? [saved, ...items] : items.map((p) => (p.id === saved.id ? saved : p)));
    setEditing(null);
  };

  const remove = async () => {
    setBusy(true);
    const res = await api(`/api/profile/practices/${removing}`, "DELETE");
    if (res.ok) {
      onItems(items.filter((p) => p.id !== removing));
      if (editing === removing) setEditing(null);
    }
    setErrors(res.ok ? {} : { form: t("site.profile.edit.removeError") });
    setBusy(false);
    setRemoving(null);
  };

  const field = (key: keyof typeof EMPTY, label: string, type = "text", hint?: string) => (
    <Field id={`practice-${key}`} label={label} hint={hint} error={errors[key]}>
      <input
        id={`practice-${key}`} type={type} value={form[key]} className={inputClass}
        aria-invalid={Boolean(errors[key])} aria-describedby={`practice-${key}-msg`}
        onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined, form: undefined }); }}
      />
    </Field>
  );

  return (
    <EditSection
      id="practices" title={t("profile.practices")} text={t("site.profile.edit.practicesText")}
      action={!editing && <button type="button" onClick={() => open()} className={button("secondary")}><Plus size={18} aria-hidden /> {t("profile.addPractice")}</button>}
    >
      {editing && (
        <form noValidate onSubmit={submit} className="mb-6 rounded-2xl bg-lilac-soft p-4 sm:p-6">
          <h3 className="text-lg font-bold text-dark-purple">{t(editing === "new" ? "profile.addPractice" : "profile.editPractice")}</h3>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {field("empresa", t("profile.company"))}
            {field("area", t("profile.area"))}
            {field("fechaInicio", t("profile.startDate"), "date")}
            {field("fechaFin", t("profile.endDate"), "date", t("profile.endDateHint"))}
          </div>
          {errors.form && <p role="alert" className="mt-4 text-sm font-semibold text-danger">{errors.form}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={button("primary")}>{busy && <Loader2 size={18} className="animate-spin" aria-hidden />} {t(editing === "new" ? "profile.add" : "site.profile.edit.savePractice")}</button>
            <button type="button" disabled={busy} onClick={() => setEditing(null)} className={button("ghost")}>{t("profile.cancel")}</button>
          </div>
        </form>
      )}
      {!editing && errors.form && <p role="alert" className="mb-4 text-sm font-semibold text-danger">{errors.form}</p>}
      {items.length === 0 ? <p className="text-ink-soft">{t("profile.noPractices")}</p> : (
        <ul className="divide-y divide-line">
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <Briefcase size={22} className="shrink-0 text-strong-purple" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-dark-purple">{p.empresa}</p>
                <p className="break-words text-dark-purple">{p.area}</p>
                <p className="text-sm text-ink-soft">{formatDateOnly(p.fechaInicio)} – {p.fechaFin ? formatDateOnly(p.fechaFin) : t("profile.inProgress")}</p>
              </div>
              <button type="button" onClick={() => open(p)} className={iconButton} aria-label={`${t("profile.editPractice")}: ${p.empresa}`}><Pencil size={18} aria-hidden /></button>
              <button type="button" onClick={() => setRemoving(p.id)} className={`${iconButton} text-danger`} aria-label={`${t("profile.delete")}: ${p.empresa}`}><Trash2 size={18} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={removing !== null} message={t("profile.confirmDelete")} busy={busy} onCancel={() => setRemoving(null)} onConfirm={remove} />
    </EditSection>
  );
}
