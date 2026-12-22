"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { button, Card, Container, starPath } from "@/components/ds";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { UserAvatar } from "@/app/community/_components/user-avatar";
import { api } from "@/lib/api-client";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";
import { isUabcComplete, toProfileForm, toProfilePayload, validateProfileForm, type ProfileForm, type ProfileFormErrors } from "@/lib/profile-form";
import { cn } from "@/lib/utils";
import CertificatesManager from "./CertificatesManager";
import EditProfileForm, { FORM_ID } from "./EditProfileForm";
import PracticesManager from "./PracticesManager";
import { ProfileHeadline } from "./ProfileHeadline";
import { todayISO, type ProfileData } from "./types";

export function EditProfile({ initial }: { initial: ProfileData }) {
  const { t } = useI18n();
  const showError = useErrorDialog();
  const router = useRouter();
  const [profile, setProfile] = useState(initial);
  const [saved, setSaved] = useState(() => toProfileForm(initial));
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const [hash] = useState(() => window.location.hash);
  const type = profile.userType;
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  // El contenido llega después de cargar la página, así que el ancla se aplica aquí.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // Con cambios sin guardar, avisa antes de cerrar la pestaña o seguir cualquier enlace del sitio.
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      setLeaveTo(url.pathname + url.search + url.hash);
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);

  // El aviso de guardado se quita solo para no tapar los campos.
  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => setState("idle"), 6000);
    return () => clearTimeout(timer);
  }, [state]);

  const onField = (key: keyof ProfileForm, value: string | string[]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setState("idle");
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateProfileForm(form, type, todayISO());
    setErrors(found);
    const first = Array.from(e.currentTarget.elements).find((el) => el.id in found);
    if (first) return (first as HTMLElement).focus();
    setState("saving");
    const res = await api<ProfileData>("/api/profile", "PUT", toProfilePayload(form, type));
    if (!res.ok || !res.data) {
      setState("error");
      return showError(res);
    }
    const fresh = toProfileForm(res.data);
    setSaved(fresh);
    setForm(fresh);
    setState("saved");
  };

  const sections = [
    { id: "about", label: t("site.profile.edit.about"), done: Boolean(profile.avatarUrl && form.description.trim()) },
    { id: "uabc", label: t(`site.auth.uabcTitle.${type}`), done: isUabcComplete(form, type) },
    { id: "interests-section", label: t(`site.profile.edit.${type === "ALUMNA" ? "interestsClubs" : "interests"}`), done: form.interests.length > 0 },
    { id: "certificates", label: t("profile.certificates"), done: profile.certificados.length > 0 },
    ...(type === "ALUMNA" ? [{ id: "practices", label: t("profile.practices"), done: profile.practicas.length > 0 }] : []),
  ];
  const name = form.fullName.trim() || profile.username;

  return (
    <main className="min-h-[80vh] bg-cream py-6 lg:py-10">
      <Container>
        <Link href="/profile" className={button("ghost", "-ml-3 px-3")}><ArrowLeft size={20} aria-hidden /> {t("profile.backToProfile")}</Link>
        <h1 className="mt-2 text-3xl font-bold text-dark-purple sm:text-4xl">{t("profile.editProfile")}</h1>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8">
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[20px] border border-line bg-white">
              <div className="h-16 bg-linear-to-r from-strong-purple to-girly-purple" />
              <div className="px-5 pb-5">
                <span className="-mt-10 inline-flex rounded-full border-4 border-white"><UserAvatar user={{ id: profile.id, username: name, avatarUrl: profile.avatarUrl }} size={80} linked={false} /></span>
                <p className="mb-1 mt-2 break-words font-heading text-xl font-bold leading-tight text-dark-purple">{name}</p>
                <ProfileHeadline small data={{ userType: type, carrera: form.carrera, areaSTEM: form.areaSTEM, campus: form.campus }} />
              </div>
            </div>
            <nav aria-label={t("site.profile.edit.sections")} className="hidden lg:block">
              <Card className="sm:p-4">
                <p className="px-3 pb-2 pt-1 text-sm text-ink-soft">{t("site.profile.edit.starHint")}</p>
                <ul>
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold text-dark-purple hover:bg-lilac-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-girly-purple">
                        <svg viewBox="-12 -12 24 24" className="h-6 w-6 shrink-0" aria-hidden><path d={starPath(0, 0, 10)} strokeWidth={1.5} className={cn("stroke-strong-purple transition-colors", s.done ? "fill-strong-purple" : "fill-white")} /></svg>
                        {s.label}
                        <span className="sr-only">, {t(`site.profile.edit.${s.done ? "done" : "pending"}`)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            </nav>
          </aside>

          <div className="min-w-0 space-y-6">
            <EditProfileForm profile={profile} form={form} errors={errors} onField={onField} onAvatar={(avatarUrl) => setProfile((p) => ({ ...p, avatarUrl }))} onSubmit={submit} />
            <CertificatesManager items={profile.certificados} onItems={(certificados) => setProfile((p) => ({ ...p, certificados }))} userId={profile.id} startOpen={hash === "#certificates"} />
            {type === "ALUMNA" && <PracticesManager items={profile.practicas} onItems={(practicas) => setProfile((p) => ({ ...p, practicas }))} />}

            <div aria-live="polite" className="sticky bottom-20 z-30 lg:bottom-6">
              {(dirty || state === "saved") && (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[20px] bg-dark-purple px-5 py-3 text-cream shadow-lg">
                  <p className="flex items-center gap-2 font-semibold">
                    {!dirty && <Check size={20} aria-hidden />}
                    {t(`site.profile.edit.${!dirty ? "saved" : state === "error" ? "saveError" : "unsaved"}`)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {dirty ? (
                      <>
                        <button type="button" disabled={state === "saving"} onClick={() => { setForm(saved); setErrors({}); setState("idle"); }} className={button("ghost", "text-cream hover:bg-cream/10")}>{t("site.profile.edit.discard")}</button>
                        <button type="submit" form={FORM_ID} disabled={state === "saving"} className={button("primary", "bg-cream text-dark-purple hover:bg-lilac")}>
                          {state === "saving" && <Loader2 size={18} className="animate-spin" aria-hidden />} {t(state === "saving" ? "profile.saving" : "profile.save")}
                        </button>
                      </>
                    ) : <Link href="/profile" className={button("onDark")}>{t("site.profile.edit.seeProfile")}</Link>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
      <ConfirmDialog
        open={leaveTo !== null} title={t("site.profile.edit.leaveTitle")} message={t("site.profile.edit.leaveText")}
        confirmLabel={t("site.profile.edit.leave")} cancelLabel={t("site.profile.edit.stay")}
        onCancel={() => setLeaveTo(null)} onConfirm={() => leaveTo && router.push(leaveTo)}
      />
    </main>
  );
}
