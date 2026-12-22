"use client";

import { useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { button } from "@/components/ds";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { api } from "@/lib/api-client";
import { uploadFile } from "@/lib/blob-upload";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const MAX_BYTES = 2 * 1024 * 1024;

/** La foto se guarda en cuanto se elige; no espera al botón del formulario. */
export function AvatarEditor({ userId, name, url, onChange }: {
  userId: string; name: string; url: string | null; onChange: (url: string | null) => void;
}) {
  const { t } = useI18n();
  const showError = useErrorDialog();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (next: string | null) => {
    const res = await api("/api/profile", "PUT", { avatarUrl: next });
    if (!res.ok) throw new Error(res.error ?? "avatar");
    onChange(next);
  };
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await job(); } catch { showError("upload"); } finally { setBusy(false); }
  };
  const choose = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > MAX_BYTES) return setError("photoRules");
    run(async () => save(await uploadFile(file, { userId, category: "images" })));
  };

  return (
    <div className="flex flex-wrap items-center gap-5">
      <UserAvatar user={{ id: userId, username: name, avatarUrl: url }} size={96} linked={false} />
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          <label className={button("secondary", cn("cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-girly-purple has-focus-visible:ring-offset-2", busy && "opacity-50"))}>
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Camera size={18} aria-hidden />}
            {t(busy ? "site.profile.edit.photoSaving" : url ? "site.profile.edit.photoChange" : "site.profile.edit.photoAdd")}
            <input type="file" accept="image/png,image/jpeg" className="sr-only" disabled={busy} onChange={choose} />
          </label>
          {url && <button type="button" disabled={busy} onClick={() => run(() => save(null))} className={button("ghost")}>{t("site.profile.edit.photoRemove")}</button>}
        </div>
        <p role={error ? "alert" : undefined} className={cn("mt-2 text-sm", error ? "font-semibold text-danger" : "text-ink-soft")}>{t(`site.profile.edit.${error || "photoHint"}`)}</p>
      </div>
    </div>
  );
}
