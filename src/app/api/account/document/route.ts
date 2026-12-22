export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { isOwnDocumentUrl } from "@/lib/account";
import { currentUserId, fail, ok, route } from "@/lib/api-server";

const TIPOS = { ALUMNA: "constancia_estudios", ACADEMICA: "constancia_laboral", EGRESADA: "comprobante_egreso" };

export const POST = route("POST /api/account/document", async (req: NextRequest) => {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized", 401);

  const body = await req.json().catch(() => null);
  const fileUrl = body?.fileUrl;
  if (!isOwnDocumentUrl(fileUrl, userId)) return fail("invalid_document", 400);
  const extension = new URL(fileUrl).pathname.split(".").pop()?.toLowerCase() ?? "";
  if (!["pdf", "jpg", "jpeg", "png"].includes(extension)) return fail("invalid_document", 400);

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { userType: true } });
  if (!user) return fail("User not found", 404);

  await prisma.$transaction([
    prisma.documento.create({
      data: { userId, tipo: TIPOS[user.userType], fileUrl, fileType: extension === "jpeg" ? "jpg" : extension },
    }),
    // Una cuenta rechazada vuelve a la lista de revisión con el documento nuevo.
    prisma.user.updateMany({
      where: { id: userId, accountStatus: "REJECTED" },
      data: { accountStatus: "PENDING", rejectionReason: null },
    }),
  ]);
  return ok({ saved: true }, 201);
});
