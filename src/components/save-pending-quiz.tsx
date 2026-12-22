"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api-client";
import { PENDING_QUIZ } from "@/lib/quiz";

/** Guarda en la cuenta el quiz recién hecho, también si se hizo antes de iniciar sesión. */
export function SavePendingQuiz() {
  const { status } = useSession();
  const pathname = usePathname();
  useEffect(() => {
    if (status !== "authenticated") return;
    const pending = sessionStorage.getItem(PENDING_QUIZ);
    if (!pending) return;
    sessionStorage.removeItem(PENDING_QUIZ);
    api("/api/quiz/submit", "POST", JSON.parse(pending)).then((r) => {
      if (!r.ok) sessionStorage.setItem(PENDING_QUIZ, pending);
    });
  }, [status, pathname]);
  return null;
}
