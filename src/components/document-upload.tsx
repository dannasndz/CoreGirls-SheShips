"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { FileText, Upload } from "lucide-react";
import { button } from "@/components/ds";
import { DOCUMENT_MAX_BYTES, DOCUMENT_TYPES } from "@/lib/account";
import { api } from "@/lib/api-client";
import { uploadFile } from "@/lib/blob-upload";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function DocumentUpload({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const showError = useErrorDialog();
  const { data: session } = useSession();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const choose = (f: File | undefined) => {
    if (!f) return;
    const problem = !DOCUMENT_TYPES.includes(f.type) ? "fileType" : f.size > DOCUMENT_MAX_BYTES ? "fileSize" : "";
    setError(problem);
    setFile(problem ? null : f);
  };

  const send = async () => {
    if (!file || !session) return;
    setSending(true);
    setError("");
    try {
      const fileUrl = await uploadFile(file, { userId: session.user.id, category: "documents" });
      const res = await api("/api/account/document", "POST", { fileUrl });
      if (!res.ok) throw new Error(res.error ?? "document");
      onDone();
    } catch {
      showError("upload");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <label className={cn(
        "flex cursor-pointer flex-col items-center gap-2 rounded-[20px] border-2 border-dashed border-girly-purple bg-lilac-soft px-6 py-10 text-center transition hover:bg-lilac",
        "has-focus-visible:ring-2 has-focus-visible:ring-girly-purple has-focus-visible:ring-offset-2"
      )}>
        {file ? <FileText size={32} className="text-strong-purple" aria-hidden /> : <Upload size={32} className="text-strong-purple" aria-hidden />}
        <span className="max-w-full break-words font-semibold text-dark-purple">{file ? file.name : t("site.auth.docDrop")}</span>
        <span className="text-sm text-ink-soft">{file ? t("site.auth.docChange") : t("site.auth.docRules")}</span>
        <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" disabled={sending} onChange={(e) => choose(e.target.files?.[0])} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{t(`site.auth.err.${error}`)}</p>}
      <button type="button" onClick={send} disabled={!file || !session || sending} className={button("primary", "mt-5 w-full")}>
        {sending ? t("site.auth.docSending") : t("site.auth.docSend")}
      </button>
    </div>
  );
}
