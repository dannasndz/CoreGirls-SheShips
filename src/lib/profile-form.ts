// Lógica del formulario "Editar perfil". Módulo puro.
export interface ProfileForm {
  fullName: string; description: string; interests: string[]; campus: string;
  carrera: string; semestre: string; clubs: string[]; fechaIngresoAlumna: string;
  sector: string; areaSTEM: string; materias: string[]; fechaInicioLabor: string;
  ocupacion: string; ubicacion: string; fechaIngreso: string; fechaEgreso: string;
}
export type ProfileFormErrors = Partial<Record<keyof ProfileForm, "required" | "semester" | "future" | "order">>;

const FIELDS: Record<string, (keyof ProfileForm)[]> = {
  ALUMNA: ["carrera", "semestre", "fechaIngresoAlumna", "clubs"],
  ACADEMICA: ["areaSTEM", "sector", "fechaInicioLabor", "materias"],
  EGRESADA: ["carrera", "ocupacion", "ubicacion", "fechaIngreso", "fechaEgreso"],
};
const COMMON: (keyof ProfileForm)[] = ["fullName", "description", "interests", "campus"];

type Source = { [K in keyof ProfileForm]?: ProfileForm[K] | number | null };

export function toProfileForm(p: Source): ProfileForm {
  const text = (v: unknown) => (v == null ? "" : String(v));
  const day = (v: unknown) => text(v).slice(0, 10);
  const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
  return {
    fullName: text(p.fullName), description: text(p.description), interests: list(p.interests), campus: text(p.campus),
    carrera: text(p.carrera), semestre: text(p.semestre), clubs: list(p.clubs), fechaIngresoAlumna: day(p.fechaIngresoAlumna),
    sector: text(p.sector), areaSTEM: text(p.areaSTEM), materias: list(p.materias), fechaInicioLabor: day(p.fechaInicioLabor),
    ocupacion: text(p.ocupacion), ubicacion: text(p.ubicacion), fechaIngreso: day(p.fechaIngreso), fechaEgreso: day(p.fechaEgreso),
  };
}

export function validateProfileForm(f: ProfileForm, userType: string, today: string): ProfileFormErrors {
  const e: ProfileFormErrors = {};
  const own = FIELDS[userType] ?? [];
  if (!f.fullName.trim()) e.fullName = "required";
  if (own.includes("semestre") && f.semestre && !/^[1-9]$/.test(f.semestre)) e.semestre = "semester";
  for (const k of ["fechaIngresoAlumna", "fechaInicioLabor", "fechaIngreso"] as const)
    if (own.includes(k) && f[k] > today) e[k] = "future";
  if (own.includes("fechaEgreso") && f.fechaIngreso && f.fechaEgreso && f.fechaEgreso < f.fechaIngreso) e.fechaEgreso = "order";
  return e;
}

/** Solo los campos del tipo de cuenta; los vacíos viajan como null para borrarlos. */
export function toProfilePayload(f: ProfileForm, userType: string): Record<string, unknown> {
  return Object.fromEntries([...COMMON, ...(FIELDS[userType] ?? [])].map((k) => {
    const v = f[k];
    return [k, typeof v === "string" ? v.trim() || null : v];
  }));
}

export function isUabcComplete(f: ProfileForm, userType: string): boolean {
  if (!f.campus) return false;
  if (userType === "ALUMNA") return Boolean(f.carrera && f.semestre);
  if (userType === "ACADEMICA") return Boolean(f.areaSTEM && f.sector && f.materias.length);
  return Boolean(f.carrera && f.ocupacion);
}
