import { describe, expect, it } from "vitest";
import { countByCampus, filterReferentes, parseReferenteManual, type Referente } from "./referentes";

const ref = (id: string, campus: Referente["campus"], areaSTEM: Referente["areaSTEM"]): Referente => ({
  id, campus, areaSTEM, manual: false, nombre: id, sector: null, fotoUrl: null, descripcion: null, materias: [], proyectos: [],
});
const list = [ref("a", "ENSENADA", "CIENCIA"), ref("b", "ENSENADA", "INGENIERIA"), ref("c", "TIJUANA", null)];

describe("referentes", () => {
  it("cuenta por municipio e incluye los vacíos", () => {
    expect(countByCampus(list)).toMatchObject({ ENSENADA: 2, TIJUANA: 1, TECATE: 0 });
  });
  it("combina área y municipio", () => {
    expect(filterReferentes(list, { area: "CIENCIA", campus: "ENSENADA" }).map((r) => r.id)).toEqual(["a"]);
    expect(filterReferentes(list, {})).toHaveLength(3);
    expect(filterReferentes(list, { area: "CIENCIA", campus: "TIJUANA" })).toEqual([]);
  });
  it("valida una referente manual", () => {
    expect(parseReferenteManual({ nombre: " Ana ", campus: "TECATE", areaSTEM: "CIENCIA", sector: "" }))
      .toEqual({ nombre: "Ana", campus: "TECATE", areaSTEM: "CIENCIA", sector: null, descripcion: null });
    expect(parseReferenteManual({ nombre: "Ana", campus: "SONORA", areaSTEM: "CIENCIA" })).toBeNull();
    expect(parseReferenteManual({ nombre: " ", campus: "TECATE", areaSTEM: "CIENCIA" })).toBeNull();
    expect(parseReferenteManual(null)).toBeNull();
  });
});
