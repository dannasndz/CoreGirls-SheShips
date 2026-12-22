export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { ok, route } from "@/lib/api-server";
import type { Referente } from "@/lib/referentes";

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

// Público: solo académicas verificadas y las que agrega administración.
export const GET = route("GET /api/referentes", async () => {
  const [users, manuales] = await Promise.all([
    prisma.user.findMany({
      where: { userType: "ACADEMICA", accountStatus: "VERIFIED", campus: { not: null } },
      select: {
        id: true, fullName: true, campus: true, areaSTEM: true, sector: true, avatarUrl: true, description: true, materias: true,
        proyectos: {
          where: { estado: { in: ["abierto", "en_progreso"] } },
          select: { id: true, nombre: true, estado: true },
          orderBy: { fechaPublicacion: "desc" },
        },
      },
      orderBy: { fullName: "asc" },
    }),
    prisma.referenteManual.findMany({ orderBy: { nombre: "asc" } }),
  ]);

  const data: Referente[] = [
    ...users.map((u) => ({
      id: u.id, manual: false, nombre: u.fullName, campus: u.campus!, areaSTEM: u.areaSTEM, sector: u.sector,
      fotoUrl: u.avatarUrl, descripcion: u.description, materias: strings(u.materias), proyectos: u.proyectos,
    })),
    ...manuales.map((m) => ({
      id: m.id, manual: true, nombre: m.nombre, campus: m.campus, areaSTEM: m.areaSTEM, sector: m.sector,
      fotoUrl: m.fotoUrl, descripcion: m.descripcion, materias: [], proyectos: [],
    })),
  ];
  return ok(data);
});
