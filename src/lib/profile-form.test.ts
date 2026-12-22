import { describe, expect, it } from "vitest";
import { isUabcComplete, toProfileForm, toProfilePayload, validateProfileForm } from "./profile-form";

const today = "2026-12-22";
const base = toProfileForm({ fullName: "Nora", campus: "ENSENADA", carrera: "Biología" });

describe("profile-form", () => {
  it("convierte nulos y fechas ISO a valores de formulario", () => {
    const f = toProfileForm({ fullName: "Nora", semestre: 6, fechaIngreso: "2020-08-10T00:00:00.000Z", clubs: null });
    expect([f.semestre, f.fechaIngreso, f.clubs, f.carrera]).toEqual(["6", "2020-08-10", [], ""]);
  });
  it("exige nombre y un semestre del 1 al 9 solo a alumnas", () => {
    expect(validateProfileForm({ ...base, fullName: " ", semestre: "12" }, "ALUMNA", today)).toEqual({ fullName: "required", semestre: "semester" });
    expect(validateProfileForm({ ...base, semestre: "12" }, "EGRESADA", today)).toEqual({});
  });
  it("revisa el orden de las fechas", () => {
    expect(validateProfileForm({ ...base, fechaIngreso: "2020-08-10", fechaEgreso: "2019-01-01" }, "EGRESADA", today)).toEqual({ fechaEgreso: "order" });
    expect(validateProfileForm({ ...base, fechaIngresoAlumna: "2027-01-01" }, "ALUMNA", today)).toEqual({ fechaIngresoAlumna: "future" });
  });
  it("envía solo los campos del tipo de cuenta y borra los vacíos", () => {
    const p = toProfilePayload({ ...base, sector: "FIAD" }, "ALUMNA");
    expect(p).not.toHaveProperty("sector");
    expect([p.semestre, p.carrera]).toEqual([null, "Biología"]);
  });
  it("sabe cuándo están completos los datos de la UABC", () => {
    expect(isUabcComplete(base, "EGRESADA")).toBe(false);
    expect(isUabcComplete({ ...base, ocupacion: "Bióloga" }, "EGRESADA")).toBe(true);
  });
});
