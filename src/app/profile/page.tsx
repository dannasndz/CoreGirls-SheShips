"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, LogOut, Pencil, ShieldCheck, Sparkles, Users } from "lucide-react";
import { button, Card } from "@/components/ds";
import { isCancelled, isPast } from "@/lib/events-filter";
import { careers } from "@/data/careers";
import { careersEs } from "@/data/careers.es";
import { useI18n } from "@/lib/i18n";
import type { ProfileData } from "./_components/types";
import { formatDate, formatDateOnly } from "./_components/types";
import PostsCard from "./_components/PostsCard";
import { ProfileView } from "./_components/ProfileView";
import CertificatesList from "./_components/CertificatesList";
import PracticesList from "./_components/PracticesList";
import ProjectsList from "./_components/ProjectsList";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const { t, locale } = useI18n();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?next=/profile");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/profile")
        .then((res) => res.json())
        .then((res) => {
          if (res.data) setProfile(res.data);
        })
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-girly-purple" />
      </div>
    );
  }

  if (!session || !profile) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-10">
        <h1 className="text-2xl font-bold text-dark-purple mb-2">
          {t("profile.pleaseLogIn")}
        </h1>
      </div>
    );
  }

  const events = profile.eventAttendances
    .map((a) => a.event)
    .filter((e) => !isPast(e) && !isCancelled(e))
    .slice(0, 4);

  const quizCareer = (locale === "es" ? careersEs : careers).find((c) => c.id === profile.quizResult?.career)?.name ?? profile.quizResult?.career;
  const linkClass = "font-semibold text-dark-purple hover:text-strong-purple hover:underline";

  return (
    <ProfileView
      own
      data={profile}
      action={
        <>
          {profile.isAdmin && <Link href="/admin/accounts" className={button("ghost")}><ShieldCheck size={18} aria-hidden /> {t("site.nav.admin")}</Link>}
          <Link href="/profile/edit" className={button("secondary")}><Pencil size={16} aria-hidden /> {t("profile.editProfile")}</Link>
        </>
      }
      side={
        <>
          {profile.accountStatus !== "VERIFIED" && (
            <Card>
              <h2 className="text-xl font-bold text-dark-purple">{t("site.profile.status")}</h2>
              <Link href="/register/status" className={button("primary", "mt-4 w-full")}>{t("site.community.seeStatus")}</Link>
            </Card>
          )}
          <Card>
            <h2 className="text-xl font-bold text-dark-purple">{t("profile.myEvents")}</h2>
            {events.length === 0 ? <p className="mt-3 text-ink-soft">{t("profile.noEventsYet")}</p> : (
              <ul className="mt-3 space-y-3">
                {events.map((e) => (
                  <li key={e.id}>
                    <Link href={`/events/${e.id}`} className={linkClass}>{e.title}</Link>
                    <p className="text-sm text-ink-soft">{formatDateOnly(e.date)}, {e.hour}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <h2 className="text-xl font-bold text-dark-purple">{t("profile.myGroups")}</h2>
            {profile.groupMemberships.length === 0 ? <p className="mt-3 text-ink-soft">{t("profile.noGroupsYet")}</p> : (
              <ul className="mt-3 space-y-2">
                {profile.groupMemberships.map(({ group }) => (
                  <li key={group.id}><Link href={`/community/groups/${group.id}`} className={`inline-flex items-center gap-2 ${linkClass}`}><Users size={16} className="shrink-0 text-strong-purple" aria-hidden /> {group.name}</Link></li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 text-xl font-bold text-dark-purple"><Sparkles size={20} className="text-strong-purple" aria-hidden /> {t("profile.careerQuiz")}</h2>
            {profile.quizResult ? (
              <>
                <p className="mt-3 font-semibold text-dark-purple">{quizCareer}</p>
                <p className="text-sm text-ink-soft">{t("profile.taken", { date: formatDate(profile.quizResult.createdAt) })}</p>
                <Link href="/quiz/result" className="mt-2 inline-block font-semibold text-strong-purple hover:underline">{t("profile.viewResults")}</Link>
              </>
            ) : <Link href="/preQuiz" className={button("secondary", "mt-4 w-full")}>{t("profile.takeTheQuiz")}</Link>}
          </Card>
          <button onClick={() => signOut({ callbackUrl: "/home" })} className={button("ghost", "w-full")}><LogOut size={18} aria-hidden /> {t("profile.logOut")}</button>
        </>
      }
    >
      <ProjectsList proyectos={profile.proyectos} own />
      {profile.userType === "ALUMNA" && <PracticesList practicas={profile.practicas} />}
      <CertificatesList certificados={profile.certificados} own />
      <PostsCard posts={profile.posts} />
    </ProfileView>
  );
}
