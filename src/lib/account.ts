// Reglas de cuenta compartidas por los formularios y la API. Módulo puro.
import { parseBlobPathname } from "./blob-path";

export const DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;

export function isValidPassword(pw: unknown): pw is string {
  return typeof pw === "string" && pw.length >= 8 && /[A-Z]/.test(pw) && /[0-9]/.test(pw);
}

export function isValidUsername(value: string) {
  return /^[a-zA-Z0-9._]{3,30}$/.test(value);
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Ruta interna a la que volver después de iniciar sesión; nunca otro sitio. */
export function safeNext(value: string | null | undefined, fallback = "/community") {
  if (!value || !value.startsWith("/") || /^\/[/\\]/.test(value) || /[\u0000-\u001f\\]/.test(value)) {
    return fallback;
  }
  return value;
}

export function isPrivateBlob(url: string) {
  return new URL(url).hostname.endsWith(".private.blob.vercel-storage.com");
}

/** Solo acepta constancias que la propia usuaria subió al almacén privado. */
export function isOwnDocumentUrl(value: unknown, userId: string): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !isPrivateBlob(value)) return false;
    const path = parseBlobPathname(decodeURIComponent(url.pathname.slice(1)), userId);
    return path?.category === "documents";
  } catch {
    return false;
  }
}
