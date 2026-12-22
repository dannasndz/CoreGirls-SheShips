import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { prisma } from "./prisma";

export const ok = <T>(data: T, status = 200) => NextResponse.json({ data, error: null }, { status });
export const fail = (error: string, status: number) => NextResponse.json({ data: null, error }, { status });

export async function currentUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

/** El permiso se lee de la base, no del token, para que retirarlo surta efecto de inmediato. */
export async function currentAdminId(): Promise<string | null> {
  const id = await currentUserId();
  if (!id) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { isAdmin: true } });
  return user?.isAdmin ? id : null;
}

/** Envuelve un handler para registrar el error y responder 500 sin filtrar detalles. */
export function route<A extends unknown[]>(name: string, handler: (...args: A) => Promise<NextResponse>) {
  return async (...args: A) => {
    try {
      return await handler(...args);
    } catch (err) {
      console.error(`${name} error:`, err);
      return fail("Internal server error", 500);
    }
  };
}

/** 401 sin sesión, 404 si la publicación no es de ese grupo, 403 si no es integrante; null si puede participar. */
export async function groupAccessError(userId: string | null | undefined, groupId: string, postId?: string) {
  if (!userId) return fail("Unauthorized", 401);
  if (postId) {
    const post = await prisma.groupPost.findUnique({ where: { id: postId }, select: { groupId: true } });
    if (post?.groupId !== groupId) return fail("Post not found", 404);
  }
  const member = await prisma.groupMember.findUnique({ where: { userId_groupId: { userId, groupId } }, select: { id: true } });
  return member ? null : fail("You must be a group member", 403);
}
