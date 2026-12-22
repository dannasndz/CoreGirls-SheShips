"use client";

import type { ComponentProps } from "react";
import { Field, inputClass } from "@/components/ds";
import { useI18n } from "@/lib/i18n";
import type { ProfileForm, ProfileFormErrors } from "@/lib/profile-form";
import { AREAS, CAMPUSES } from "@/lib/referentes";
import { AvatarEditor } from "./AvatarEditor";
import { EditSection } from "./EditSection";
import TagInput from "./TagInput";
import type { ProfileData } from "./types";

export const FORM_ID = "profile-form";
type TextKey = { [K in keyof ProfileForm]: ProfileForm[K] extends string ? K : never }[keyof ProfileForm];
type ListKey = Exclude<keyof ProfileForm, TextKey>;

export default function EditProfileForm({ profile, form, errors, onField, onAvatar, onSubmit }: {
  profile: ProfileData;
  form: ProfileForm;
  errors: ProfileFormErrors;
  onField: (key: keyof ProfileForm, value: string | string[]) => void;
  onAvatar: (url: string | null) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  const { t } = useI18n();
  const type = profile.userType;
  const error = (key: keyof ProfileForm) => errors[key] && t(`site.profile.edit.err.${errors[key]}`);
  const control = (key: TextKey) => ({
    id: key, name: key, value: form[key],
    "aria-invalid": Boolean(errors[key]), "aria-describedby": `${key}-msg`,
    onChange: (e: { target: { value: string } }) => onField(key, e.target.value),
  });
  const text = (key: TextKey, label: string, props: ComponentProps<"input"> = {}) => (
    <Field id={key} label={label} error={error(key)}><input {...control(key)} className={inputClass} {...props} /></Field>
  );
  const select = (key: TextKey, label: string, options: [string, string][], hint?: string) => (
    <Field id={key} label={label} hint={hint} error={error(key)}>
      <select {...control(key)} className={inputClass}>
        {!form[key] && <option value="">{t("site.auth.choose")}</option>}
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Field>
  );
  const tags = (key: ListKey, label: string, placeholder: string) => (
    <Field id={key} label={label} hint={t("site.profile.edit.tagHint")}>
      <TagInput id={key} values={form[key]} onChange={(v) => onField(key, v)} placeholder={placeholder} />
    </Field>
  );
  const e = (key: string) => t(`site.profile.edit.${key}`);
  const onMap = type === "ACADEMICA" && profile.accountStatus === "VERIFIED";

  return (
    <form id={FORM_ID} noValidate onSubmit={onSubmit} className="space-y-6">
      <EditSection id="about" title={e("about")} text={e("aboutText")}>
        <AvatarEditor userId={profile.id} name={form.fullName || profile.username} url={profile.avatarUrl} onChange={onAvatar} />
        <div className="mt-6 space-y-5">
          {text("fullName", t("profile.fullName"), { autoComplete: "name" })}
          <Field id="description" label={t("profile.aboutMe")} hint={t(`site.profile.edit.descriptionHint.${type}`)}>
            <textarea {...control("description")} rows={5} className={inputClass} />
          </Field>
        </div>
      </EditSection>

      <EditSection id="uabc" title={t(`site.auth.uabcTitle.${type}`)}>
        <div className="grid gap-5 sm:grid-cols-2">
          {type !== "ACADEMICA" && <div className="sm:col-span-2">{text("carrera", t("profile.career"))}</div>}
          {select("campus", t("profile.campus"), CAMPUSES.map((c) => [c, t(`site.campus.${c}`)]), onMap ? e("campusHint") : undefined)}
          {type === "ALUMNA" && (
            <>
              {text("semestre", t("profile.semester"), { inputMode: "numeric", maxLength: 2 })}
              {text("fechaIngresoAlumna", t("profile.entryDateLabel"), { type: "date" })}
            </>
          )}
          {type === "ACADEMICA" && (
            <>
              {select("areaSTEM", t("profile.areaStem"), AREAS.map((a) => [a, t(`site.area.${a}`)]))}
              {text("sector", t("site.auth.sector"))}
              {text("fechaInicioLabor", t("profile.laborStart"), { type: "date" })}
              <div className="sm:col-span-2">{tags("materias", t("profile.subjects"), e("subjectsExample"))}</div>
            </>
          )}
          {type === "EGRESADA" && (
            <>
              {text("ocupacion", t("site.auth.occupation"))}
              {text("fechaIngreso", t("profile.entryDateLabel"), { type: "date" })}
              {text("fechaEgreso", t("profile.graduationDate"), { type: "date" })}
              <div className="sm:col-span-2">{text("ubicacion", e("location"))}</div>
            </>
          )}
        </div>
      </EditSection>

      <EditSection id="interests-section" title={e(type === "ALUMNA" ? "interestsClubs" : "interests")} text={e("interestsText")}>
        <div className="space-y-5">
          {tags("interests", t("profile.interests"), e("interestsExample"))}
          {type === "ALUMNA" && tags("clubs", t("profile.clubs"), e("clubsExample"))}
        </div>
      </EditSection>
    </form>
  );
}
