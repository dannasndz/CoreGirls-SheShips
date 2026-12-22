// Lógica del mapa de referentes (RF-15 a RF-17). Módulo puro.
export const CAMPUSES = [
  "ENSENADA", "MEXICALI", "TIJUANA", "TECATE", "PLAYAS_DE_ROSARITO", "SAN_QUINTIN", "SAN_FELIPE",
] as const;
export type CampusKey = (typeof CAMPUSES)[number];

export const AREAS = ["CIENCIA", "TECNOLOGIA", "INGENIERIA", "MATEMATICAS"] as const;
export type AreaKey = (typeof AREAS)[number];

export interface Referente {
  id: string;
  manual: boolean;
  nombre: string;
  campus: CampusKey;
  areaSTEM: AreaKey | null;
  sector: string | null;
  fotoUrl: string | null;
  descripcion: string | null;
  materias: string[];
  proyectos: { id: string; nombre: string; estado: string }[];
}

export function isCampus(value: unknown): value is CampusKey {
  return (CAMPUSES as readonly unknown[]).includes(value);
}

export function isArea(value: unknown): value is AreaKey {
  return (AREAS as readonly unknown[]).includes(value);
}

export function filterReferentes(
  list: Referente[],
  { area, campus }: { area?: AreaKey | null; campus?: CampusKey | null }
): Referente[] {
  return list.filter(
    (r) => (!area || r.areaSTEM === area) && (!campus || r.campus === campus)
  );
}

export function countByCampus(list: Referente[]): Record<CampusKey, number> {
  const counts = Object.fromEntries(CAMPUSES.map((c) => [c, 0])) as Record<CampusKey, number>;
  for (const r of list) counts[r.campus] += 1;
  return counts;
}

export interface ReferenteManualInput {
  nombre: string;
  campus: CampusKey;
  areaSTEM: AreaKey;
  sector: string | null;
  descripcion: string | null;
}

export function parseReferenteManual(body: unknown): ReferenteManualInput | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = (v: unknown, max: number) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
  const nombre = text(b.nombre, 120);
  if (!nombre || !isCampus(b.campus) || !isArea(b.areaSTEM)) return null;
  return {
    nombre, campus: b.campus, areaSTEM: b.areaSTEM,
    sector: text(b.sector, 120), descripcion: text(b.descripcion, 600),
  };
}
