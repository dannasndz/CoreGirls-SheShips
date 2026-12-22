"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api-client";
import type { ProfileData } from "./types";

/** Perfil de la usuaria con sesión; sin sesión la manda a iniciarla y luego de vuelta a path. */
export function useOwnProfile(path: string) {
  const { status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    api<ProfileData>("/api/profile").then((r) => {
      setFailed(!r.data);
      if (r.data) setProfile(r.data);
    });
  }, []);
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/login?next=${path}`);
    if (status === "authenticated") load();
  }, [status, router, path, load]);

  return { profile, failed, retry: () => { setFailed(false); load(); } };
}
