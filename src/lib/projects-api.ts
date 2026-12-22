import { prisma } from "./prisma";

export const PROJECT_USER_SELECT = {
  id: true,
  username: true,
  fullName: true,
  avatarUrl: true,
  userType: true,
} as const;

export const projectInclude = {
  encargadas: { select: PROJECT_USER_SELECT },
  _count: { select: { interesadas: true, solicitudes: true } },
} as const;

export const solicitudInclude = {
  select: {
    id: true,
    estado: true,
    message: true,
    createdAt: true,
    decidedAt: true,
    userId: true,
    user: { select: PROJECT_USER_SELECT },
  },
  orderBy: { createdAt: "desc" as const },
};

/** Lo que necesita la consulta de un proyecto para presentarProyecto(). */
export const projectQuery = (userId: string) => ({
  ...projectInclude,
  interesadas: { where: { userId }, select: { id: true } },
  solicitudes: solicitudInclude,
});

type Persona = { id: string; username: string; avatarUrl: string | null };

/** Lo que cada quien puede ver: las solicitudes son de las encargadas y los nombres completos piden sesión. */
export function presentProject<
  P extends { encargadas: Persona[]; interesadas: unknown[]; solicitudes: { id: string; estado: string; userId: string }[] },
>({ interesadas, solicitudes, ...project }: P, userId: string) {
  const mine = solicitudes.find((s) => s.userId === userId);
  return {
    ...project,
    encargadas: userId ? project.encargadas : project.encargadas.map(({ id, username, avatarUrl }) => ({ id, username, avatarUrl })),
    interestedByMe: interesadas.length > 0,
    acceptedCount: solicitudes.filter((s) => s.estado === "aceptada").length,
    mySolicitud: mine ? { id: mine.id, estado: mine.estado } : null,
    solicitudes: project.encargadas.some((e) => e.id === userId) ? solicitudes : [],
  };
}

export async function loadProjectEncargadaIds(id: string) {
  const project = await prisma.proyecto.findUnique({
    where: { id },
    select: {
      id: true,
      cupoMaximo: true,
      estado: true,
      fechaFin: true,
      encargadas: { select: { id: true } },
    },
  });
  if (!project) return null;
  return {
    id: project.id,
    cupoMaximo: project.cupoMaximo,
    estado: project.estado,
    fechaFin: project.fechaFin,
    encargadaIds: project.encargadas.map((e) => e.id),
  };
}

export async function countAccepted(proyectoId: string, excludeId?: string) {
  return prisma.proyectoSolicitud.count({
    where: {
      proyectoId,
      estado: "aceptada",
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}
