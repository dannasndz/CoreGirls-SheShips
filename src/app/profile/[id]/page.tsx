"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProfileSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { NotFoundView } from "@/components/not-found-view";
import { ProfileView } from "../_components/ProfileView";
import CertificatesList from "../_components/CertificatesList";
import ProjectsList from "../_components/ProjectsList";
import type { CertificateItem, ProjectItem } from "../_components/types";

interface PublicProfileData {
  id: string;
  username: string;
  userType: string;
  fullName: string;
  avatarUrl: string | null;
  description: string | null;
  interests: string[];
  campus: string | null;
  carrera: string | null;
  sector: string | null;
  areaSTEM: string | null;
  materias: string[];
  ocupacion: string | null;
  ubicacion: string | null;
  createdAt: string;
  certificados: CertificateItem[];
  proyectos: ProjectItem[];
  quizResult: { career: string; createdAt: string } | null;
  _count: { posts: number };
}

export default function PublicProfilePage() {
  const { status } = useSession();
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [problem, setProblem] = useState<"missing" | "failed" | null>(null);

  const load = useCallback(() => {
    api<PublicProfileData>(`/api/users/${id}`).then((r) => {
      setProblem(r.data ? null : r.status === 404 ? "missing" : "failed");
      if (r.data) setProfile(r.data);
    });
  }, [id]);
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/login?next=/profile/${id}`);
    if (status === "authenticated") load();
  }, [status, id, router, load]);

  if (problem === "missing") return <NotFoundView title={t("profile.notFound")} />;
  if (!profile) return problem ? <LoadError page onRetry={() => { setProblem(null); load(); }} /> : <ProfileSkeleton />;

  return (
    <ProfileView data={profile}>
      <ProjectsList proyectos={profile.proyectos} />
      <CertificatesList certificados={profile.certificados} />
    </ProfileView>
  );
}
