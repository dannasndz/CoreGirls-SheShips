export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentAdminId, fail, ok, route } from "@/lib/api-server";

export const PATCH = route(
  "PATCH /api/admin/accounts/[id]",
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    if (!(await currentAdminId())) return fail("Forbidden", 403);
    const { id } = await params;
    const body = await req.json().catch(() => null);
    const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 500) : "";

    if (body?.action !== "approve" && body?.action !== "reject") return fail("invalid_action", 400);
    if (body.action === "reject" && !reason) return fail("reason_required", 400);

    const { count } = await prisma.user.updateMany({
      where: { id },
      data:
        body.action === "approve"
          ? { accountStatus: "VERIFIED", rejectionReason: null }
          : { accountStatus: "REJECTED", rejectionReason: reason },
    });
    return count ? ok({ id }) : fail("User not found", 404);
  }
);
