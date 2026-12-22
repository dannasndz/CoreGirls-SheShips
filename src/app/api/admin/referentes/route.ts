export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentAdminId, fail, ok, route } from "@/lib/api-server";
import { parseReferenteManual } from "@/lib/referentes";

export const POST = route("POST /api/admin/referentes", async (req: NextRequest) => {
  const addedById = await currentAdminId();
  if (!addedById) return fail("Forbidden", 403);
  const data = parseReferenteManual(await req.json().catch(() => null));
  if (!data) return fail("invalid_referente", 400);
  return ok(await prisma.referenteManual.create({ data: { ...data, addedById } }), 201);
});
