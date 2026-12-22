export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentAdminId, fail, ok, route } from "@/lib/api-server";
import { parseReferenteManual } from "@/lib/referentes";

type Context = { params: Promise<{ id: string }> };

export const PUT = route("PUT /api/admin/referentes/[id]", async (req: NextRequest, { params }: Context) => {
  if (!(await currentAdminId())) return fail("Forbidden", 403);
  const { id } = await params;
  const data = parseReferenteManual(await req.json().catch(() => null));
  if (!data) return fail("invalid_referente", 400);
  const { count } = await prisma.referenteManual.updateMany({ where: { id }, data });
  return count ? ok({ id }) : fail("Not found", 404);
});

export const DELETE = route("DELETE /api/admin/referentes/[id]", async (_req: NextRequest, { params }: Context) => {
  if (!(await currentAdminId())) return fail("Forbidden", 403);
  const { id } = await params;
  const { count } = await prisma.referenteManual.deleteMany({ where: { id } });
  return count ? ok({ id }) : fail("Not found", 404);
});
