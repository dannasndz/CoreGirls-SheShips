"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, Check, FlaskConical, GraduationCap, NotebookPen } from "lucide-react";
import { AuthShell, AuthTitle } from "@/components/auth-shell";
import { DocumentUpload } from "@/components/document-upload";
import { button, Field, inputClass } from "@/components/ds";
import { PasswordInput } from "@/components/password-input";
import { isValidEmail, isValidPassword, isValidUsername } from "@/lib/account";
import { api } from "@/lib/api-client";
import { AREAS, CAMPUSES } from "@/lib/referentes";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TYPES = [
  { value: "ALUMNA", Icon: NotebookPen },
  { value: "ACADEMICA", Icon: FlaskConical },
  { value: "EGRESADA", Icon: GraduationCap },
] as const;

const EMPTY = {
  userType: "ALUMNA", fullName: "", birthDate: "", email: "", username: "", password: "",
  campus: "", carrera: "", semestre: "", sector: "", areaSTEM: "", ocupacion: "", fechaEgreso: "",
};
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form | "form", string>>;

function validate(f: Form, step: number): Errors {
  const e: Errors = {};
  const need = (...keys: (keyof Form)[]) => keys.forEach((k) => { if (!f[k].trim()) e[k] = "required"; });
  if (step === 1) {
    if (!isValidEmail(f.email.trim())) e.email = "email";
    if (!isValidUsername(f.username.trim())) e.username = "username";
    if (!isValidPassword(f.password)) e.password = "password";
    const year = Number(f.birthDate.slice(0, 4));
    if (year < 1920 || new Date(f.birthDate).getTime() > Date.now()) e.birthDate = "birthDate";
    need("fullName", "birthDate", "email", "username", "password");
  }
  if (step === 2) {
    need("campus");
    if (f.userType === "ACADEMICA") need("areaSTEM");
    else need("carrera");
    if (f.userType === "ALUMNA" && !/^[1-9]$/.test(f.semestre)) e.semestre = f.semestre ? "semester" : "required";
  }
  return e;
}

export default function RegisterPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { status } = useSession();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const creating = useRef(false);

  // Quien ya tenía sesión no necesita registrarse; quien acaba de crearla sigue al documento.
  useEffect(() => {
    if (status === "authenticated" && !creating.current) router.replace("/community");
  }, [status, router]);

  const set = (key: keyof Form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };
  const control = (key: keyof Form) => ({
    id: key, name: key, value: form[key],
    "aria-invalid": Boolean(errors[key]), "aria-describedby": `${key}-msg`,
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  });
  const field = (key: keyof Form, label: string, props: ComponentProps<"input"> = {}, hint?: string) => (
    <Field id={key} label={label} hint={hint} error={errors[key] && t(`site.auth.err.${errors[key]}`)}>
      <input {...control(key)} className={inputClass} {...props} />
    </Field>
  );
  const select = (key: keyof Form, label: string, options: [string, string][], hint?: string) => (
    <Field id={key} label={label} hint={hint} error={errors[key] && t(`site.auth.err.${errors[key]}`)}>
      <select {...control(key)} className={inputClass}>
        <option value="">{t("site.auth.choose")}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Field>
  );

  const create = async () => {
    setSaving(true);
    creating.current = true;
    const email = form.email.trim();
    const payload = Object.fromEntries(Object.entries({ ...form, email }).filter(([, v]) => v !== ""));
    const res = await api("/api/auth/register", "POST", payload);
    if (!res.ok) {
      setSaving(false);
      creating.current = false;
      if (res.status === 409) {
        setStep(1);
        setErrors(res.error?.startsWith("Email") ? { email: "emailTaken" } : { username: "usernameTaken" });
      } else setErrors({ form: "generic" });
      return;
    }
    const login = await signIn("credentials", { email, password: form.password, redirect: false });
    setSaving(false);
    if (login?.error) router.push("/login?next=/register/status&created=1");
    else setStep(3);
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(form, step);
    setErrors(found);
    const first = Array.from(e.currentTarget.elements).find((el) => el.id in found);
    if (first) {
      (first as HTMLElement).focus();
      return;
    }
    if (step === 2) create();
    else setStep(step + 1);
  };

  const type = form.userType;
  const titles = [
    { title: t("site.auth.typeTitle"), text: t("site.auth.typeText") },
    { title: t("site.auth.generalTitle") },
    { title: t(`site.auth.uabcTitle.${type}`) },
    { title: t("site.auth.docTitle"), text: t(`site.auth.docText.${type}`) },
  ];

  return (
    <AuthShell step={step}>
      <AuthTitle eyebrow={t("site.auth.stepOf", { n: step + 1 })} {...titles[step]} />

      {step === 3 ? (
        <>
          <DocumentUpload onDone={() => router.push("/register/status")} />
          <Link href="/register/status" className={button("ghost", "mt-2 w-full")}>{t("site.auth.docLater")}</Link>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          {step === 0 && (
            <fieldset className="space-y-4">
              <legend className="sr-only">{titles[0].title}</legend>
              {TYPES.map(({ value, Icon }) => (
                <label key={value} className={cn(
                  "flex cursor-pointer items-center gap-4 rounded-[20px] border-2 bg-white p-5 transition has-focus-visible:ring-2 has-focus-visible:ring-girly-purple has-focus-visible:ring-offset-2",
                  type === value ? "border-strong-purple bg-lilac-soft" : "border-line hover:border-girly-purple"
                )}>
                  <input type="radio" name="userType" value={value} checked={type === value} onChange={() => set("userType", value)} className="sr-only" />
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-lilac text-strong-purple"><Icon size={26} aria-hidden /></span>
                  <span className="flex-1">
                    <span className="block font-heading text-xl font-bold text-dark-purple">{t(`site.userType.${value}`)}</span>
                    <span className="text-ink-soft">{t(`site.auth.typeDesc.${value}`)}</span>
                  </span>
                  {type === value && <span className="flex h-7 w-7 items-center justify-center rounded-full bg-strong-purple text-white"><Check size={18} aria-hidden /></span>}
                </label>
              ))}
            </fieldset>
          )}

          {step === 1 && (
            <>
              {field("fullName", t("site.auth.fullName"), { autoComplete: "name", autoFocus: true })}
              {field("birthDate", t("site.auth.birthDate"), { type: "date", autoComplete: "bday" })}
              {field("email", t("site.auth.email"), { type: "email", autoComplete: "email" }, t("site.auth.emailHint"))}
              {field("username", t("site.auth.username"), { autoComplete: "username", autoCapitalize: "none", spellCheck: false, maxLength: 30 }, t("site.auth.usernameHint"))}
              <Field id="password" label={t("site.auth.password")} hint={t("site.auth.passwordHint")} error={errors.password && t(`site.auth.err.${errors.password}`)}>
                <PasswordInput {...control("password")} autoComplete="new-password" />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              {select("campus", t("site.auth.campus"), CAMPUSES.map((c) => [c, t(`site.campus.${c}`)]))}
              {type === "ACADEMICA" ? (
                <>
                  {select("areaSTEM", t("site.auth.area"), AREAS.map((a) => [a, t(`site.area.${a}`)]), t("site.auth.areaHint"))}
                  {field("sector", t("site.auth.sector"), {}, t("site.auth.optional"))}
                </>
              ) : field("carrera", t("site.auth.career"))}
              {type === "ALUMNA" && field("semestre", t("site.auth.semester"), { type: "number", min: 1, max: 9, inputMode: "numeric" })}
              {type === "EGRESADA" && (
                <>
                  {field("ocupacion", t("site.auth.occupation"), {}, t("site.auth.optional"))}
                  {field("fechaEgreso", t("site.auth.graduation"), { type: "date" }, t("site.auth.optional"))}
                </>
              )}
            </>
          )}

          {errors.form && <p role="alert" className="font-semibold text-danger">{t(`site.auth.err.${errors.form}`)}</p>}
          <div className="flex items-center justify-between pt-2">
            {step > 0 ? (
              <button type="button" onClick={() => setStep(step - 1)} disabled={saving} className={button("ghost", "px-3")}><ArrowLeft size={18} aria-hidden /> {t("site.common.back")}</button>
            ) : <span />}
            <button type="submit" disabled={saving} className={button("primary")}>
              {step < 2 ? t("site.common.continue") : saving ? t("site.auth.creating") : t("site.auth.createAccount")}
            </button>
          </div>
        </form>
      )}

      {step === 0 && (
        <p className="mt-8 text-ink-soft">{t("site.auth.haveAccount")} <Link href="/login" className="font-semibold text-strong-purple hover:underline">{t("site.nav.login")}</Link></p>
      )}
    </AuthShell>
  );
}
