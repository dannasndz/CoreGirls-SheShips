import { describe, expect, it } from "vitest";
import { isOwnDocumentUrl, isValidPassword, safeNext } from "./account";

describe("safeNext", () => {
  it("acepta rutas internas", () => {
    expect(safeNext("/events/1?x=2")).toBe("/events/1?x=2");
  });
  it.each([null, "", "https://malo.com", "//malo.com", "/\\malo.com", "javascript:alert(1)", "/\t/malo.com"])(
    "rechaza %s", (v) => expect(safeNext(v)).toBe("/community")
  );
});

describe("isOwnDocumentUrl", () => {
  const base = "https://abc.private.blob.vercel-storage.com/users/u1/documents/constancia-x1.pdf";
  it("acepta un documento propio", () => expect(isOwnDocumentUrl(base, "u1")).toBe(true));
  it("rechaza uno guardado en el almacén público", () => expect(isOwnDocumentUrl(base.replace("private", "public"), "u1")).toBe(false));
  it("rechaza el de otra usuaria", () => expect(isOwnDocumentUrl(base, "u2")).toBe(false));
  it("rechaza otra categoría", () =>
    expect(isOwnDocumentUrl(base.replace("documents", "images"), "u1")).toBe(false));
  it("rechaza otros sitios", () => {
    expect(isOwnDocumentUrl("https://malo.com/users/u1/documents/a.pdf", "u1")).toBe(false);
    expect(isOwnDocumentUrl("javascript:alert(1)", "u1")).toBe(false);
    expect(isOwnDocumentUrl(null, "u1")).toBe(false);
  });
});

describe("isValidPassword", () => {
  it("pide 8 caracteres, mayúscula y número", () => {
    expect(isValidPassword("Segura12")).toBe(true);
    expect(isValidPassword("segura12")).toBe(false);
    expect(isValidPassword("Segura")).toBe(false);
    expect(isValidPassword(undefined)).toBe(false);
  });
});
