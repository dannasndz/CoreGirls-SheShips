"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { AuthShell, AuthTitle, useGoBack } from "@/components/auth-shell";
import { button, Field, inputClass } from "@/components/ds";
import { PasswordInput } from "@/components/password-input";
import { safeNext } from "@/lib/account";
import { AuthSkeleton } from "@/components/ds/skeleton";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";

function Login() {
  const { t } = useI18n();
  const showError = useErrorDialog();
  const router = useRouter();
  const goBack = useGoBack();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { status } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "authenticated") router.replace(next);
  }, [status, router, next]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await signIn("credentials", { email: email.trim(), password, redirect: false });
      // Con sesión, el efecto de arriba lleva a la página de destino.
      if (res?.error) setError("site.auth.badLogin");
    } catch {
      showError("offline");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell onBack={goBack}>
      <AuthTitle title={t("site.auth.loginTitle")} />
      {params.get("created") && <p className="mb-5 rounded-xl bg-lilac p-4 font-semibold text-strong-purple">{t("site.auth.loginFirst")}</p>}
      <form onSubmit={submit} className="space-y-5">
        <Field id="email" label={t("site.auth.email")}>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field id="password" label={t("site.auth.password")}>
          <PasswordInput id="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Link href="/forgot-password" className="inline-block py-1 font-semibold text-strong-purple hover:underline">{t("site.auth.forgot")}</Link>
        {error && <p role="alert" className="font-semibold text-danger">{t(error)}</p>}
        <button type="submit" disabled={busy} className={button("primary", "w-full")}>{busy ? t("site.auth.entering") : t("site.auth.enter")}</button>
      </form>
      <p className="mt-8 text-ink-soft">{t("site.auth.noAccount")} <Link href="/register" className="font-semibold text-strong-purple hover:underline">{t("site.nav.signup")}</Link></p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<AuthShell><AuthSkeleton /></AuthShell>}><Login /></Suspense>;
}
