// Traduce una respuesta fallida de la API al aviso que ve la usuaria. Módulo puro.
export const ERROR_KINDS = ["offline", "session", "forbidden", "gone", "full", "closed", "conflict", "invalid", "upload", "server"] as const;
export type ErrorKind = (typeof ERROR_KINDS)[number];

export function errorKind({ status, error }: { status: number; error?: string | null }): ErrorKind {
  if (status === 0) return "offline";
  if (status === 401) return "session";
  if (status === 403) return "forbidden";
  if (status === 404) return "gone";
  if (status === 400 || status === 409) {
    if (/\bfull\b|está lleno/i.test(error ?? "")) return "full";
    if (/not open|está cerrado|fecha de fin del proyecto/i.test(error ?? "")) return "closed";
    return status === 409 ? "conflict" : "invalid";
  }
  return "server";
}

/** Solo tiene caso repetir la misma acción cuando falló el camino, no los datos ni los permisos. */
export const canRetry = (kind: ErrorKind) => kind === "offline" || kind === "server";
