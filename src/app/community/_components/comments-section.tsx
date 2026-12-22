"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ChevronDown,
  ChevronUp,
  Send,
  MoreHorizontal,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import { timeAgo, CommentData } from "./helpers";
import { UserAvatar } from "./user-avatar";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ItemsSkeleton } from "@/components/ds/skeleton";
import { api } from "@/lib/api-client";
import { useErrorDialog } from "@/components/error-dialog";
import { useI18n } from "@/lib/i18n";

interface CommentsSectionProps {
  apiBase: string;
  onCountChange?: (delta: 1 | -1) => void;
}

export function CommentsSection({ apiBase, onCountChange }: CommentsSectionProps) {
  const { t, locale } = useI18n();
  const showError = useErrorDialog();
  const { data: session } = useSession();
  const [comments, setComments] = useState<CommentData[] | null | undefined>(); // undefined: cargando, null: no se pudo cargar
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const fetchComments = useCallback(() => {
    api<CommentData[]>(`${apiBase}/comments`).then((r) => setComments((prev) => r.data ?? prev ?? null));
  }, [apiBase]);

  useEffect(() => {
    if (expanded) fetchComments();
  }, [expanded, fetchComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    const res = await api(`${apiBase}/comments`, "POST", { content: newComment });
    setSubmitting(false);
    if (!res.ok) return showError(res);
    setNewComment("");
    fetchComments();
    onCountChange?.(1);
  };

  const startEdit = (c: CommentData) => {
    setMenuOpenId(null);
    setEditingId(c.id);
    setEditContent(c.content);
    setActionError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent("");
    setActionError("");
  };

  const saveEdit = async (id: string) => {
    if (!editContent.trim()) {
      setActionError(t("comments.required"));
      return;
    }
    setSavingId(id);
    setActionError("");
    const res = await api<CommentData>(`${apiBase}/comments/${id}`, "PUT", { content: editContent });
    setSavingId(null);
    const saved = res.data;
    if (!res.ok || !saved) return showError(res);
    setComments((prev) => prev?.map((c) => (c.id === id ? { ...c, content: saved.content } : c)));
    setEditingId(null);
    setEditContent("");
  };

  const confirmDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    const res = await api(`${apiBase}/comments/${confirmId}`, "DELETE");
    setDeleting(false);
    setConfirmId(null);
    if (!res.ok) return showError(res);
    setComments((prev) => prev?.filter((c) => c.id !== confirmId));
    onCountChange?.(-1);
  };

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="flex items-center gap-1 text-sm text-ink-soft hover:text-girly-purple transition"
      >
        <ChevronDown size={14} />
        {t("comments.show")}
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => setExpanded(false)}
        className="flex items-center gap-1 text-sm text-ink-soft hover:text-girly-purple transition"
      >
        <ChevronUp size={14} />
        {t("comments.hide")}
      </button>

      {actionError && (
        <p className="text-xs text-red-500 font-medium">{actionError}</p>
      )}

      {comments === undefined && <ItemsSkeleton count={2} icon="h-7 w-7 rounded-full" lines={2} />}
      {comments === null && (
        <p className="text-sm text-ink-soft">
          {t("site.common.loadError")}{" "}
          <button type="button" onClick={() => { setComments(undefined); fetchComments(); }} className="font-semibold text-strong-purple hover:underline">{t("site.common.retry")}</button>
        </p>
      )}
      {comments?.length === 0 && (
        <p className="text-sm text-ink-soft">{t("comments.none")}</p>
      )}

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {comments?.map((c) => {
          const isOwner = session?.user?.id === c.author.id;
          const isEditing = editingId === c.id;

          return (
            <div key={c.id} className="flex gap-2">
              <UserAvatar user={c.author} size={28} />
              <div className="flex-1 bg-cream rounded-lg px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <Link
                      href={`/profile/${c.author.id}`}
                      className="text-sm font-semibold text-dark-purple hover:text-girly-purple hover:underline transition truncate"
                    >
                      {c.author.username}
                    </Link>
                    <span className="text-[10px] text-ink-soft shrink-0">
                      {timeAgo(c.createdAt, locale)}
                    </span>
                  </div>

                  {isOwner && !isEditing && (
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setMenuOpenId(menuOpenId === c.id ? null : c.id)
                        }
                        aria-label={t("post.options")}
                        className="p-1 rounded-full text-ink-soft hover:text-dark-purple hover:bg-light-pink/40 transition"
                      >
                        <MoreHorizontal size={15} />
                      </button>

                      {menuOpenId === c.id && (
                        <>
                          <button
                            type="button"
                            aria-hidden
                            tabIndex={-1}
                            className="fixed inset-0 z-10 cursor-default"
                            onClick={() => setMenuOpenId(null)}
                          />
                          <div className="absolute right-0 top-full mt-1 z-20 w-36 rounded-lg border border-line bg-white shadow-lg py-1">
                            <button
                              type="button"
                              onClick={() => startEdit(c)}
                              className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-dark-purple hover:bg-cream transition"
                            >
                              <Pencil size={12} /> {t("comments.edit")}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                setConfirmId(c.id);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 transition"
                            >
                              <Trash2 size={12} /> {t("comments.delete")}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-1.5 space-y-1.5">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-dark-purple placeholder:text-dark-purple/40 focus:outline-none focus:ring-2 focus:ring-girly-purple resize-y"
                      placeholder={t("comments.editPlaceholder")}
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(c.id)}
                        disabled={savingId === c.id}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-strong-purple text-white text-xs font-semibold hover:bg-strong-purple transition disabled:opacity-50"
                      >
                        {savingId === c.id && (
                          <Loader2 size={12} className="animate-spin" />
                        )}
                        {t("comments.save")}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="px-3 py-1 rounded-full border border-line text-ink-soft text-xs font-semibold hover:bg-cream transition"
                      >
                        {t("comments.cancel")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-dark-purple mt-0.5">
                    {c.content}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={t("comments.placeholder")}
          className="flex-1 rounded-lg border border-line bg-cream px-3 py-1.5 text-sm text-dark-purple placeholder:text-dark-purple/40 focus:outline-none focus:ring-2 focus:ring-girly-purple"
        />
        <button
          type="submit"
          disabled={submitting || !newComment.trim()}
          aria-label={t("comments.send")}
          className="px-2.5 py-1.5 rounded-lg bg-strong-purple text-white hover:bg-purple-hover transition disabled:opacity-50"
        >
          <Send size={14} />
        </button>
      </form>

      <ConfirmDialog
        open={confirmId !== null}
        message={t("comments.confirmDelete")}
        busy={deleting}
        onCancel={() => setConfirmId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
