"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PenLine, Search, X } from "lucide-react";
import { button, Card, chip, Container, inputClass, Notice } from "@/components/ds";
import type { AccountStatusData } from "@/app/register/status/page";
import { api } from "@/lib/api-client";
import { isCancelled, isPast } from "@/lib/events-filter";
import { useI18n } from "@/lib/i18n";
import { PostData, GroupData, EventData, ProjectData, STEM_CATEGORIES } from "./_components/helpers";
import { PostCard } from "./_components/post-card";
import { CreatePostForm } from "./_components/create-post-form";
import { CreateGroupModal } from "./_components/create-group-modal";
import { LeftSidebar } from "./_components/left-sidebar";
import { RightSidebar } from "./_components/right-sidebar";
import { GroupsList } from "./_components/groups-list";

type View = "feed" | "liked" | "groups";
const VIEWS = [["feed", "posts"], ["liked", "liked"], ["groups", "groups"]] as const;
const CATEGORY_KEYS: Record<string, string> = {
  Science: "exploreCareers.science",
  Technology: "exploreCareers.technology",
  Engineer: "exploreCareers.engineering",
  Mathematics: "exploreCareers.mathematics",
};
const PAGE_SIZE = 20;

export default function CommunityPage() {
  const { data: session, status } = useSession();
  const { t } = useI18n();
  const router = useRouter();
  const [posts, setPosts] = useState<PostData[]>([]);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [events, setEvents] = useState<EventData[]>([]);
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [account, setAccount] = useState<AccountStatusData | null>(null);
  const [activeView, setActiveView] = useState<View>("feed");
  const [activeCategory, setActiveCategory] = useState("All");
  const [topic, setTopic] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [likedPosts, setLikedPosts] = useState<PostData[]>([]);
  const [loadingLiked, setLoadingLiked] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const filtering = activeCategory !== "All" || topic !== null || search.trim() !== "";

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`/api/forum/posts?limit=${PAGE_SIZE}`);
      const data = await res.json();
      if (data.data) {
        setPosts(data.data);
        setNextCursor(data.nextCursor ?? null);
        setHasMore(Boolean(data.nextCursor));
      }
    } catch {
      // ignore
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/forum/posts?limit=${PAGE_SIZE}&cursor=${nextCursor}`
      );
      const data = await res.json();
      if (data.data) {
        setPosts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const more = (data.data as PostData[]).filter((p) => !seen.has(p.id));
          return [...prev, ...more];
        });
        setNextCursor(data.nextCursor ?? null);
        setHasMore(Boolean(data.nextCursor));
      }
    } catch {
      // ignore
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore]);

  const fetchLikedPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/forum/posts/liked");
      const data = await res.json();
      if (data.data) setLikedPosts(data.data);
    } catch {
      // ignore
    } finally {
      setLoadingLiked(false);
    }
  }, []);

  const fetchGroups = useCallback(async () => {
    try {
      const res = await fetch("/api/groups");
      const data = await res.json();
      if (data.data) setGroups(data.data);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?next=/community");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchPosts();
    fetchGroups();
    api<EventData[]>("/api/events").then((r) => setEvents(r.data ?? []));
    api<ProjectData[]>("/api/projects").then((r) => setProjects(r.data ?? []));
    api<AccountStatusData>("/api/account/status").then((r) => setAccount(r.data));
  }, [status, fetchPosts, fetchGroups]);

  useEffect(() => {
    if (activeView === "liked" && status === "authenticated") fetchLikedPosts();
  }, [activeView, status, fetchLikedPosts]);

  // Carga infinita: observa el centinela al final del feed
  useEffect(() => {
    if (activeView !== "feed" || !hasMore || filtering) return;
    const el = loadMoreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "250px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeView, hasMore, loadMore, filtering]);

  const handleLike = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              _count: {
                ...p._count,
                likes: p.likedByMe
                  ? p._count.likes - 1
                  : p._count.likes + 1,
              },
            }
          : p
      )
    );
    try {
      await fetch(`/api/forum/posts/${postId}/like`, { method: "POST" });
    } catch {
      fetchPosts();
    }
  };

  const handleLikedPostLike = async (postId: string) => {
    setLikedPosts((prev) => prev.filter((p) => p.id !== postId));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: false, _count: { ...p._count, likes: p._count.likes - 1 } }
          : p
      )
    );
    try {
      await fetch(`/api/forum/posts/${postId}/like`, { method: "POST" });
    } catch {
      fetchLikedPosts();
    }
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setLikedPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handlePostUpdated = (updated: PostData) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
    );
    setLikedPosts((prev) =>
      prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
    );
  };

  const handleCreatePost = async (data: {
    title: string;
    content: string;
    categories: string[];
    tags: string[];
  }) => {
    try {
      const res = await fetch("/api/forum/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setShowCreatePost(false);
        fetchPosts();
        return true;
      }
    } catch {
      // ignore
    }
    return false;
  };

  const query = search.trim().toLowerCase();
  const matches = (p: PostData) =>
    (activeCategory === "All" || (p.categories ?? []).includes(activeCategory)) &&
    (!topic || (p.tags ?? []).includes(topic)) &&
    (!query || `${p.title} ${p.content} ${(p.tags ?? []).join(" ")}`.toLowerCase().includes(query));
  const visiblePosts = posts.filter(matches);
  const topics = Array.from(new Set(posts.flatMap((p) => p.tags ?? []))).slice(0, 12);

  if (status !== "authenticated") {
    return <main className="min-h-[80vh] bg-cream py-16 text-center text-ink-soft">{t("site.common.loading")}</main>;
  }

  return (
    <main className="min-h-[80vh] bg-cream pb-12">
      <div className="relative flex min-h-[200px] items-center overflow-hidden bg-[#fff8f3]">
        <Image src="/community-people.png" alt="" width={1280} height={500} priority
          className="absolute left-1/2 top-0 w-[1280px] max-w-none -translate-x-1/2" />
        <div className="relative mx-auto w-[calc(100%-2rem)] max-w-2xl rounded-[20px] bg-white p-5 sm:p-6">
          <h1 className="text-2xl font-bold text-strong-purple sm:text-3xl">{t("site.community.hello", { name: session.user.name })}</h1>
          <button onClick={() => setShowCreatePost(true)}
            className="mt-3 flex min-h-12 w-full items-center justify-between gap-3 rounded-full border-2 border-girly-purple px-5 text-left text-ink-soft transition hover:bg-lilac-soft focus-visible:ring-2 focus-visible:ring-girly-purple focus-visible:ring-offset-2 focus-visible:outline-none">
            {t("site.community.compose")} <PenLine size={20} className="shrink-0 text-strong-purple" aria-hidden />
          </button>
        </div>
      </div>

      <Container className="pt-6">
        {account && account.accountStatus !== "VERIFIED" && (
          <p className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-lilac px-5 py-3 font-semibold text-dark-purple">
            {account.accountStatus === "REJECTED" ? t("site.community.rejected") : t("site.community.pending")}
            <Link href="/register/status" className="text-strong-purple underline underline-offset-4">{t("site.community.seeStatus")}</Link>
          </p>
        )}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {VIEWS.map(([view, key]) => (
              <button key={view} aria-pressed={activeView === view} onClick={() => setActiveView(view)} className={chip(activeView === view)}>{t(`site.community.${key}`)}</button>
            ))}
          </div>
          {activeView === "feed" && (
            <label className="relative w-full sm:w-72">
              <span className="sr-only">{t("site.community.search")}</span>
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-strong-purple" aria-hidden />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("site.community.search")} className={`${inputClass} pl-11`} />
            </label>
          )}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[250px_1fr] xl:grid-cols-[250px_1fr_280px]">
          <div className="hidden space-y-6 lg:block">
            <LeftSidebar user={session.user} groups={groups} topics={topics} activeTopic={topic}
              onTopic={(v) => { setTopic(v); setActiveView("feed"); }} onCreateGroup={() => setShowCreateGroup(true)} />
          </div>

          <section className="min-w-0 space-y-5">
            {activeView === "feed" && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {["All", ...STEM_CATEGORIES].map((cat) => (
                    <button key={cat} aria-pressed={activeCategory === cat} onClick={() => setActiveCategory(cat)}
                      className={`min-h-9 rounded-full px-3 text-sm font-semibold transition ${activeCategory === cat ? "bg-lilac text-strong-purple" : "text-ink-soft hover:bg-lilac-soft"}`}>
                      {cat === "All" ? t("common.all") : t(CATEGORY_KEYS[cat])}
                    </button>
                  ))}
                  {topic && (
                    <button onClick={() => setTopic(null)} aria-label={`${t("site.community.clearTopic")}: ${topic}`} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-strong-purple px-3 text-sm font-semibold text-white">
                      #{topic} <X size={14} aria-hidden />
                    </button>
                  )}
                </div>
                {loadingPosts ? <Card><p className="text-center text-ink-soft">{t("community.loadingPosts")}</p></Card>
                  : visiblePosts.length === 0 && <Notice>{filtering ? t("site.community.noResults") : t("community.noPosts")}</Notice>}
                {visiblePosts.map((post) => (
                  <PostCard key={post.id} post={post} onLike={handleLike} commentsApiBase={`/api/forum/posts/${post.id}`} onDeleted={handlePostDeleted} onUpdated={handlePostUpdated} />
                ))}
                <div ref={loadMoreRef} />
                {loadingMore ? <p className="py-4 text-center text-ink-soft">{t("community.loadingMore")}</p>
                  : filtering && hasMore ? (
                    <div className="text-center"><button onClick={loadMore} className={button("secondary")}>{t("site.community.loadMore")}</button></div>
                  ) : !hasMore && !loadingPosts && visiblePosts.length > 0 && <p className="py-4 text-center text-sm text-ink-soft">{t("community.endOfFeed")}</p>}
              </>
            )}

            {activeView === "liked" && (
              <>
                {loadingLiked ? <Card><p className="text-center text-ink-soft">{t("community.loadingLiked")}</p></Card>
                  : likedPosts.length === 0 && <Notice>{t("community.noLikedPosts")}</Notice>}
                {likedPosts.map((post) => (
                  <PostCard key={post.id} post={post} onLike={handleLikedPostLike} commentsApiBase={`/api/forum/posts/${post.id}`} onDeleted={handlePostDeleted} onUpdated={handlePostUpdated} />
                ))}
              </>
            )}

            {activeView === "groups" && <GroupsList groups={groups} onCreateGroup={() => setShowCreateGroup(true)} />}
          </section>

          <div className="hidden xl:block">
            <RightSidebar events={events.filter((e) => !isCancelled(e) && !isPast(e)).slice(0, 3)} projects={projects.filter((p) => p.estado === "abierto").slice(0, 3)} />
          </div>
        </div>
      </Container>

      {showCreatePost && <CreatePostForm onSubmit={handleCreatePost} onCancel={() => setShowCreatePost(false)} />}
      <CreateGroupModal open={showCreateGroup} onClose={() => setShowCreateGroup(false)} onCreated={fetchGroups} />
    </main>
  );
}
