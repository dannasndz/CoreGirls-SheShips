export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentAdminId, fail, ok, route } from "@/lib/api-server";

const STATUSES = ["PENDING", "VERIFIED", "REJECTED"] as const;

export const GET = route("GET /api/admin/accounts", async (req: NextRequest) => {
  if (!(await currentAdminId())) return fail("Forbidden", 403);
  const status = STATUSES.find((s) => s === req.nextUrl.searchParams.get("status")) ?? "PENDING";

  const [accounts, pending] = await Promise.all([
    prisma.user.findMany({
      where: { accountStatus: status },
      select: {
        id: true, username: true, fullName: true, email: true, avatarUrl: true, userType: true, campus: true, carrera: true, semestre: true,
        sector: true, areaSTEM: true, ocupacion: true, fechaEgreso: true, accountStatus: true, rejectionReason: true, createdAt: true,
        documentos: { select: { id: true, tipo: true, fileUrl: true, fileType: true, uploadedAt: true }, orderBy: { uploadedAt: "desc" } },
      },
      orderBy: { createdAt: status === "PENDING" ? "asc" : "desc" },
    }),
    prisma.user.count({ where: { accountStatus: "PENDING" } }),
  ]);
  return ok({ accounts, pending });
});
