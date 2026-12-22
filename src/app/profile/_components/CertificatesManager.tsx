"use client";

import { useState } from "react";
import { Award, ExternalLink, FileText, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { button, Field, inputClass } from "@/components/ds";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DOCUMENT_MAX_BYTES, DOCUMENT_TYPES } from "@/lib/account";
import { api } from "@/lib/api-client";
import { uploadFile } from "@/lib/blob-upload";
import { useI18n } from "@/lib/i18n";
import { EditSection, iconButton } from "./EditSection";
import { formatDate, type CertificateItem } from "./types";

export default function CertificatesManager({ items, onItems, userId, startOpen }: {
  items: CertificateItem[]; onItems: (items: CertificateItem[]) => void; userId: string; startOpen: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(startOpen);
  const [nombre, setNombre] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);

  const close = () => { setOpen(false); setNombre(""); setFile(null); setError(""); };
  const choose = (f: File | undefined) => {
    if (!f) return;
    const problem = !DOCUMENT_TYPES.includes(f.type) ? "fileType" : f.size > DOCUMENT_MAX_BYTES ? "fileSize" : "";
    setError(problem && t(`site.auth.err.${problem}`));
    setFile(problem ? null : f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !file) return setError(t("site.profile.edit.certificateMissing"));
    setBusy(true);
    setError("");
    try {
      const fileUrl = await uploadFile(file, { userId, category: "documents" });
      const res = await api<CertificateItem>("/api/profile/certificates", "POST", { nombre, fileUrl });
      if (!res.ok || !res.data) throw new Error(res.error ?? "certificate");
      onItems([res.data, ...items]);
      close();
    } catch {
      setError(t("site.auth.err.upload"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    const res = await api(`/api/profile/certificates/${removing}`, "DELETE");
    if (res.ok) onItems(items.filter((c) => c.id !== removing));
    setError(res.ok ? "" : t("site.profile.edit.removeError"));
    setBusy(false);
    setRemoving(null);
  };

  return (
    <EditSection
      id="certificates" title={t("profile.certificates")} text={t("site.profile.edit.certificatesText")}
      action={!open && <button type="button" onClick={() => setOpen(true)} className={button("secondary")}><Plus size={18} aria-hidden /> {t("profile.addCertificate")}</button>}
    >
      {open && (
        <form noValidate onSubmit={submit} className="mb-6 space-y-5 rounded-2xl bg-lilac-soft p-4 sm:p-6">
          <Field id="certificateName" label={t("profile.certificateName")}>
            <input id="certificateName" value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} />
          </Field>
          <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-girly-purple bg-white px-4 py-4 transition hover:bg-lilac has-focus-visible:ring-2 has-focus-visible:ring-girly-purple has-focus-visible:ring-offset-2">
            {file ? <FileText size={24} className="shrink-0 text-strong-purple" aria-hidden /> : <Upload size={24} className="shrink-0 text-strong-purple" aria-hidden />}
            <span className="min-w-0">
              <span className="block break-words font-semibold text-dark-purple">{file ? file.name : t("site.auth.docDrop")}</span>
              <span className="block text-sm text-ink-soft">{t(file ? "site.auth.docChange" : "site.auth.docRules")}</span>
            </span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" disabled={busy} onChange={(e) => choose(e.target.files?.[0])} />
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={button("primary")}>{busy && <Loader2 size={18} className="animate-spin" aria-hidden />} {t(busy ? "profile.uploading" : "profile.uploadCertificate")}</button>
            <button type="button" disabled={busy} onClick={close} className={button("ghost")}>{t("profile.cancel")}</button>
          </div>
        </form>
      )}
      {!open && error && <p role="alert" className="mb-4 text-sm font-semibold text-danger">{error}</p>}
      {items.length === 0 ? <p className="text-ink-soft">{t("profile.noCertificates")}</p> : (
        <ul className="divide-y divide-line">
          {items.map((c) => (
            <li key={c.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <Award size={22} className="shrink-0 text-strong-purple" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-dark-purple">{c.nombre}</p>
                <p className="text-sm text-ink-soft">{formatDate(c.uploadedAt)}</p>
              </div>
              <a href={c.fileUrl} target="_blank" rel="noopener noreferrer" className={iconButton} aria-label={`${t("profile.viewFile")}: ${c.nombre}`}><ExternalLink size={18} aria-hidden /></a>
              <button type="button" onClick={() => setRemoving(c.id)} className={`${iconButton} text-danger`} aria-label={`${t("profile.delete")}: ${c.nombre}`}><Trash2 size={18} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={removing !== null} message={t("profile.confirmDelete")} busy={busy} onCancel={() => setRemoving(null)} onConfirm={remove} />
    </EditSection>
  );
}
