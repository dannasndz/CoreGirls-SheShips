export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

/** fetch a nuestra API; nunca lanza, para que cada pantalla decida qué mostrar. */
export async function api<T>(url: string, method = "GET", body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data: json?.data ?? null, error: json?.error ?? null };
  } catch {
    return { ok: false, status: 0, data: null, error: "network" };
  }
}
