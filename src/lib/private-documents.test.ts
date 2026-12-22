import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ admin: null as string | null, user: null as string | null, doc: null as object | null, get: vi.fn() }));
vi.mock("@vercel/blob", () => ({ get: m.get }));
vi.mock("@/lib/prisma", () => ({ prisma: { documento: { findUnique: async () => m.doc } } }));
vi.mock("@/lib/api-server", () => ({
  currentAdminId: async () => m.admin,
  currentUserId: async () => m.user,
  fail: (error: string, status: number) => Response.json({ data: null, error }, { status }),
  route: (_: string, handler: unknown) => handler,
}));

import { GET } from "@/app/api/admin/documents/[id]/route";
import { POST } from "@/app/api/account/document/upload/route";

const open = () => GET(new Request("http://x"), { params: Promise.resolve({ id: "d1" }) });
const PRIVATE = "https://abc.private.blob.vercel-storage.com/users/u1/documents/a.pdf";

describe("abrir una constancia", () => {
  beforeEach(() => {
    m.admin = "a1"; m.doc = { fileUrl: PRIVATE, fileType: "pdf" };
    m.get.mockReset().mockResolvedValue({ stream: new Blob(["contenido"]).stream() });
    vi.stubEnv("BLOB_PRIVATE_READ_WRITE_TOKEN", "privado");
  });

  it("la niega a quien no administra, sin tocar el almacén", async () => {
    m.admin = null;
    expect((await open()).status).toBe(403);
    expect(m.get).not.toHaveBeenCalled();
  });

  it("la entrega sin dejar copia en caché", async () => {
    const res = await open();
    expect(await res.text()).toBe("contenido");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(m.get).toHaveBeenCalledWith(PRIVATE, { access: "private", token: "privado" });
  });

  it("responde 404 si no existe", async () => {
    m.doc = null;
    expect((await open()).status).toBe(404);
  });
});

describe("subir una constancia", () => {
  const ask = (pathname: string) => POST(new Request("http://x", {
    method: "POST", body: JSON.stringify({ type: "blob.generate-client-token", payload: { pathname, clientPayload: null, multipart: false } }),
  }));
  beforeEach(() => { m.user = "u1"; vi.stubEnv("BLOB_PRIVATE_READ_WRITE_TOKEN", "vercel_blob_rw_almacen_secreto"); });

  it("da permiso solo para la carpeta propia", async () => {
    expect((await (await ask("users/u1/documents/a.pdf")).json()).clientToken).toMatch(/^vercel_blob_client_almacen_/);
    expect((await ask("users/u2/documents/a.pdf")).status).toBe(400);
    expect((await ask("users/u1/images/a.png")).status).toBe(400);
  });

  it("nunca cae en el almacén público si falta el privado", async () => {
    vi.stubEnv("BLOB_PRIVATE_READ_WRITE_TOKEN", "");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_publico_secreto");
    expect((await ask("users/u1/documents/a.pdf")).status).toBe(503);
  });
});
