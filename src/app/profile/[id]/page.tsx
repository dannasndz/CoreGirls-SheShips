"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?next=/profile/${id}`);
      return;
    }
    if (status === "authenticated" && id) {
      fetch(`/api/users/${id}`)
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok || !data.data) {
            setNotFound(true);
          } else {
            setProfile(data.data);
          }
        })
        .catch(() => setNotFound(true))
        .finally(() => setLoading(false));
    }
  }, [status, id, router]);

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-girly-purple" />
      </div>
    );
  }

  if (notFound || !profile) return <NotFoundView title={t("profile.notFound")} />;

  return (
    <ProfileView data={profile}>
      <ProjectsList proyectos={profile.proyectos} />
      <CertificatesList certificados={profile.certificados} />
    </ProfileView>
  );
}
