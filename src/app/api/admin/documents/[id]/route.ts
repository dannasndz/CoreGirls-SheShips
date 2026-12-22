export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { isPrivateBlob } from "@/lib/account";
import { currentAdminId, fail, route } from "@/lib/api-server";

const TYPES: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };

/** Única forma de abrir una constancia: solo administración, y sin revelar la dirección del archivo. */
export const GET = route("GET /api/admin/documents/[id]", async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  if (!(await currentAdminId())) return fail("Forbidden", 403);
  const { id } = await params;
  const doc = await prisma.documento.findUnique({ where: { id }, select: { fileUrl: true, fileType: true } });
  if (!doc) return fail("Document not found", 404);

  // Las constancias subidas antes de este cambio siguen en el almacén público.
  const file = await get(doc.fileUrl, isPrivateBlob(doc.fileUrl)
    ? { access: "private", token: process.env.BLOB_PRIVATE_READ_WRITE_TOKEN }
    : { access: "public" });
  if (!file?.stream) return fail("Document not found", 404);

  return new NextResponse(file.stream, {
    headers: {
      "Content-Type": TYPES[doc.fileType] ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="constancia.${doc.fileType}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
