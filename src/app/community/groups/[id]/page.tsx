"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { button, Card, Container, Notice, Tag } from "@/components/ds";
import { GroupSkeleton, PostsSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { NotFoundView } from "@/components/not-found-view";
import { api } from "@/lib/api-client";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";
import type { PostData } from "../../_components/helpers";
import { CreatePostForm } from "../../_components/create-post-form";
import { PostCard } from "../../_components/post-card";
import { UserAvatar } from "../../_components/user-avatar";

interface GroupDetail {
  id: string;
  name: string;
  description: string;
  members: { id: string; role: string; user: { id: string; username: string; avatarUrl?: string | null } }[];
  _count: { members: number; posts: number };
}

export default function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useI18n();
  const showError = useErrorDialog();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [problem, setProblem] = useState<"missing" | "failed" | null>(null);
  const [posts, setPosts] = useState<PostData[] | null | undefined>(); // undefined: cargando, null: no se pudo cargar
  const [writing, setWriting] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api<GroupDetail>(`/api/groups/${id}`).then((r) => {
    setProblem(r.ok ? null : r.status === 404 ? "missing" : "failed");
    if (r.data) setGroup(r.data);
  }), [id]);
  const loadPosts = useCallback(() => {
    api<PostData[]>(`/api/groups/${id}/posts`).then((r) => setPosts(r.data));
  }, [id]);

  const isMember = Boolean(session && group?.members.some((m) => m.user.id === session.user.id));

  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/login?next=/community/groups/${id}`);
    if (status === "authenticated") load();
  }, [status, router, id, load]);
  useEffect(() => {
    if (isMember) loadPosts();
  }, [isMember, loadPosts]);

  if (problem === "missing") return <NotFoundView title={t("site.group.notFound")} />;
  if (!group) return problem ? <LoadError page onRetry={() => { setProblem(null); load(); }} /> : <GroupSkeleton />;

  const toggleMembership = async () => {
    setBusy(true);
    const res = await api(`/api/groups/${id}/join`, "POST");
    if (res.ok) await load();
    else showError(res, toggleMembership);
    setBusy(false);
  };

  const toggleLike = (postId: string) =>
    setPosts((prev) => prev?.map((p) => p.id === postId
      ? { ...p, likedByMe: !p.likedByMe, _count: { ...p._count, likes: p._count.likes + (p.likedByMe ? -1 : 1) } }
      : p));
  const like = async (postId: string) => {
    toggleLike(postId);
    const res = await api(`/api/groups/${id}/posts/${postId}/like`, "POST");
    if (!res.ok) {
      toggleLike(postId); // no se guardó: se regresa como estaba
      showError(res, () => like(postId));
    }
  };

  const publish = async (data: { title: string; content: string; categories: string[]; tags: string[] }) => {
    const res = await api(`/api/groups/${id}/posts`, "POST", data);
    if (res.ok) {
      setWriting(false);
      loadPosts();
      load();
    } else showError(res);
    return res.ok;
  };

  const { members, posts: postCount } = group._count;

  return (
    <main className="min-h-[80vh] bg-cream py-8">
      <Container className="max-w-5xl">
        <Link href="/community" className="mb-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-strong-purple hover:underline">
          <ArrowLeft size={16} aria-hidden /> {t("site.group.back")}
        </Link>
        <Card className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 basis-72">
            <h1 className="break-words text-3xl font-bold text-dark-purple">{group.name}</h1>
            {group.description && <p className="mt-2 text-lg text-dark-purple">{group.description}</p>}
            <p className="mt-2 text-sm text-ink-soft">
              {members} {t(members === 1 ? "community.member" : "community.members")}, {postCount} {t(postCount === 1 ? "community.post" : "community.posts")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isMember && <button onClick={() => setWriting(true)} className={button("primary")}><Plus size={18} aria-hidden /> {t("site.group.post")}</button>}
            <button onClick={toggleMembership} disabled={busy} className={button(isMember ? "ghost" : "primary")}>{t(isMember ? "site.group.leave" : "site.group.join")}</button>
          </div>
        </Card>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_260px]">
          <section className="min-w-0 space-y-5">
            {!isMember ? <Notice>{t("site.group.joinHint")}</Notice>
              : posts === undefined ? <PostsSkeleton count={2} />
              : posts === null ? <LoadError onRetry={() => { setPosts(undefined); loadPosts(); }} />
              : posts.length === 0 ? <Notice>{t("site.group.empty")}</Notice>
              : posts.map((post) => (
                <PostCard key={post.id} post={post} onLike={like} commentsApiBase={`/api/groups/${id}/posts/${post.id}`}
                  onDeleted={(postId) => { setPosts((prev) => prev?.filter((p) => p.id !== postId)); load(); }}
                  onUpdated={(updated) => setPosts((prev) => prev?.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)))} />
              ))}
          </section>

          <Card>
            <h2 className="mb-3 text-lg font-bold text-dark-purple">{t("site.group.members")}</h2>
            <ul className="space-y-3">
              {group.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <UserAvatar user={m.user} size={32} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/profile/${m.user.id}`} className="block truncate text-dark-purple hover:text-strong-purple hover:underline">{m.user.username}</Link>
                    {m.role === "admin" && <Tag>{t("site.group.admin")}</Tag>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Container>
      {writing && <CreatePostForm onSubmit={publish} onCancel={() => setWriting(false)} placeholder={t("site.group.share")} />}
    </main>
  );
}
