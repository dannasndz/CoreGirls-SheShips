"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api-client";

/** Inscribe o cancela; sin sesión manda a iniciarla y regresa a la misma página. */
export function useAttend(onDone: () => void) {
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const attend = async (eventId: string) => {
    if (status !== "authenticated") {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusyId(eventId);
    setError(false);
    const res = await api(`/api/events/${eventId}/attend`, "POST");
    setBusyId(null);
    setError(!res.ok);
    onDone();
  };

  return { attend, busyId, error };
}
