import { describe, expect, it } from "vitest";
import { isPast } from "@/lib/events-filter";
import { hasStarted, localDateTime, localDay } from "@/lib/local-time";
import { getJoinBlockReason } from "@/lib/projects-validation";

// 18:30 del 15 de junio en Tijuana; en UTC ya es día 16.
const evening = new Date("2026-06-16T01:30:00Z");

describe("hora de Baja California", () => {
  it("no depende de la zona del servidor", () => {
    expect(localDateTime(evening)).toBe("2026-06-15T18:30");
    expect(localDay(evening)).toBe("2026-06-15");
    expect(localDateTime(new Date("2026-01-16T08:00:00Z"))).toBe("2026-01-16T00:00");
  });

  it("un evento de hoy más tarde todavía no empieza", () => {
    expect(hasStarted("2026-06-15", "19:00", evening)).toBe(false);
    expect(hasStarted("2026-06-15", "18:00", evening)).toBe(true);
    expect(hasStarted("2026-06-14", "23:00", evening)).toBe(true);
  });

  it("el evento de hoy sigue abierto hasta medianoche", () => {
    const event = { id: "x", date: "2026-06-15T00:00:00.000Z", modality: "", estado: "" };
    expect(isPast(event, evening)).toBe(false);
    expect(isPast(event, new Date("2026-06-16T07:01:00Z"))).toBe(true);
  });

  it("un proyecto recibe solicitudes durante todo su último día", () => {
    const base = { isEncargada: false, estado: "abierto", cupoMaximo: null, acceptedCount: 0, fechaFin: new Date("2026-06-15T00:00:00Z") };
    expect(getJoinBlockReason({ ...base, now: evening })).toBeNull();
    expect(getJoinBlockReason({ ...base, now: new Date("2026-06-16T07:01:00Z") })).toBe("fecha_fin");
    expect(getJoinBlockReason({ ...base, fechaFin: null, estado: "concluido" })).toBe("cerrado");
  });
});
