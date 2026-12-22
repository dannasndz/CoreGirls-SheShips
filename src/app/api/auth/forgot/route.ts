export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidEmail } from "@/lib/account";
import { fail, ok, route } from "@/lib/api-server";
import { mailEnabled, sendMail } from "@/lib/mail";
import { hashToken, newToken, RESET_TTL_MS } from "@/lib/reset-token";

export const POST = route("POST /api/auth/forgot", async (req: NextRequest) => {
  if (!mailEnabled()) return fail("mail_unavailable", 503);

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!isValidEmail(email)) return fail("invalid_email", 400);

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (user) {
    const token = newToken();
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetToken: hashToken(token), passwordResetExpires: new Date(Date.now() + RESET_TTL_MS) },
    });
    const link = new URL(`/reset-password?token=${token}`, process.env.NEXTAUTH_URL).toString();
    try {
      await sendMail(
        email,
        "Crea otra contraseña en +Mujeres STEM",
        `Abre este enlace para crear una contraseña nueva. Vence en 1 hora.\n\n${link}\n\nSi no lo pediste, ignora este correo: tu contraseña no cambia.`
      );
    } catch (err) {
      // Responder distinto revelaría que el correo tiene cuenta.
      console.error("POST /api/auth/forgot mail error:", err);
    }
  }
  return ok({ sent: true });
});
