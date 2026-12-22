export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/hash";
import { isValidPassword } from "@/lib/account";
import { fail, ok, route } from "@/lib/api-server";
import { hashToken } from "@/lib/reset-token";

export const POST = route("POST /api/auth/reset", async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  if (!token) return fail("invalid_token", 400);
  if (!isValidPassword(body.password)) return fail("invalid_password", 400);

  // Una sola operación: el enlace no puede usarse dos veces a la vez.
  const { count } = await prisma.user.updateMany({
    where: { passwordResetToken: hashToken(token), passwordResetExpires: { gt: new Date() } },
    data: { password: await hashPassword(body.password), passwordResetToken: null, passwordResetExpires: null },
  });
  return count === 1 ? ok({ reset: true }) : fail("invalid_token", 400);
});
