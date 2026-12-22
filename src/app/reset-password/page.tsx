"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell, AuthTitle } from "@/components/auth-shell";
import { button, Field } from "@/components/ds";
import { PasswordInput } from "@/components/password-input";
import { isValidPassword } from "@/lib/account";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

function Reset() {
  const { t } = useI18n();
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "invalid">(token ? "idle" : "invalid");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPassword(password)) return setError("site.auth.err.password");
    setError("");
    setState("busy");
    const res = await api("/api/auth/reset", "POST", { token, password });
    setState(res.ok ? "done" : res.error === "invalid_token" ? "invalid" : "idle");
    if (!res.ok) setError("site.common.actionError");
  };

  if (state === "done") {
    return (
      <>
        <AuthTitle title={t("site.auth.resetDone")} text={t("site.auth.resetDoneText")} />
        <Link href="/login" className={button("primary")}>{t("site.nav.login")}</Link>
      </>
    );
  }
  if (state === "invalid") {
    return (
      <>
        <AuthTitle title={t("site.auth.resetTitle")} text={t("site.auth.resetInvalid")} />
        <Link href="/forgot-password" className={button("primary")}>{t("site.auth.askNew")}</Link>
      </>
    );
  }
  return (
    <>
      <AuthTitle title={t("site.auth.resetTitle")} />
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field id="password" label={t("site.auth.newPassword")} hint={t("site.auth.passwordHint")} error={error && t(error)}>
          <PasswordInput id="password" autoComplete="new-password" aria-invalid={Boolean(error)} aria-describedby="password-msg" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <button type="submit" disabled={state === "busy"} className={button("primary", "w-full")}>{state === "busy" ? t("site.auth.resetSaving") : t("site.auth.resetSave")}</button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return <AuthShell><Suspense><Reset /></Suspense></AuthShell>;
}
