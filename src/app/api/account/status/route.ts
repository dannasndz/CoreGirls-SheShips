export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { currentUserId, fail, ok, route } from "@/lib/api-server";

export const GET = route("GET /api/account/status", async () => {
  const id = await currentUserId();
  if (!id) return fail("Unauthorized", 401);
  const user = await prisma.user.findUnique({
    where: { id },
    select: { userType: true, accountStatus: true, rejectionReason: true, isAdmin: true, _count: { select: { documentos: true } } },
  });
  if (!user) return fail("User not found", 404);
  const { _count, ...rest } = user;
  return ok({ ...rest, hasDocument: _count.documentos > 0 });
});
