"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthShell, AuthTitle } from "@/components/auth-shell";
import { button, Field, inputClass } from "@/components/ds";
import { api } from "@/lib/api-client";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const showError = useErrorDialog();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "unavailable">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    const res = await api("/api/auth/forgot", "POST", { email: email.trim() });
    const unavailable = res.error === "mail_unavailable";
    setState(res.ok ? "sent" : unavailable ? "unavailable" : "idle");
    if (!res.ok && !unavailable) showError(res);
  };

  return (
    <AuthShell>
      {state === "sent" ? (
        <AuthTitle title={t("site.auth.forgotSent")} text={t("site.auth.forgotSentText", { email: email.trim() })} />
      ) : (
        <>
          <AuthTitle title={t("site.auth.forgotTitle")} text={t("site.auth.forgotText")} />
          <form onSubmit={submit} className="space-y-5">
            <Field id="email" label={t("site.auth.email")}>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </Field>
            {state === "unavailable" && (
              <p role="alert" className="font-semibold text-danger">{t("site.auth.forgotUnavailable")}</p>
            )}
            <button type="submit" disabled={state === "busy"} className={button("primary", "w-full")}>{state === "busy" ? t("site.auth.forgotSending") : t("site.auth.forgotSend")}</button>
          </form>
        </>
      )}
      <Link href="/login" className={button("ghost", "mt-6 px-3")}>{t("site.auth.backToLogin")}</Link>
    </AuthShell>
  );
}
