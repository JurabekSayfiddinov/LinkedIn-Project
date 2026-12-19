"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Bookmark, Clock, Edit3, Heart, Link2, MessageCircle, Send, Trash2, X,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Button, Card } from "@/components/ui";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import { ContentBody, timeAgoLabel } from "@/components/NewsModals";
import toast from "react-hot-toast";

interface ArticleComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  text: string;
  createdAt: string;
}

interface Article {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorHeadline?: string;
  title: string;
  coverImage?: string;
  body: string;
  readingTime?: number;
  likes?: number;
  userLiked?: boolean;
  userSaved?: boolean;
  isOwn?: boolean;
  createdAt: string;
  comments?: ArticleComment[];
}

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [sending, setSending] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editCover, setEditCover] = useState("");
  const [saving, setSaving] = useState(false);
  const [related, setRelated] = useState<Article[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/api/articles/${id}`);
      setArticle(res.data);
      const all = await api.get("/api/articles");
      setRelated((all.data || []).filter((a: Article) => a.id !== id).slice(0, 3));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleLike = async () => {
    if (!article) return;
    try {
      const res = await api.post(`/api/articles/${article.id}/like`);
      setArticle({ ...article, userLiked: res.data.liked, likes: res.data.likes });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const toggleSave = async () => {
    if (!article) return;
    try {
      const res = await api.post(`/api/articles/${article.id}/save`);
      setArticle({ ...article, userSaved: res.data.saved });
      toast.success(res.data.saved ? "Статья сохранена" : "Удалено из сохранённых");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Ссылка скопирована");
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article || !commentText.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/api/articles/${article.id}/comments`, {
        text: commentText.trim(),
      });
      setArticle({
        ...article,
        comments: [...(article.comments || []), res.data],
      });
      setCommentText("");
      toast.success("Комментарий добавлен");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const openEdit = () => {
    if (!article) return;
    setEditTitle(article.title);
    setEditBody(article.body);
    setEditCover(article.coverImage || "");
    setEditOpen(true);
  };

  const saveEdit = async () => {
    if (!article || !editTitle.trim() || !editBody.trim()) {
      toast.error("Заполните заголовок и текст");
      return;
    }
    setSaving(true);
    try {
      const res = await api.put(`/api/articles/${article.id}`, {
        title: editTitle.trim(),
        body: editBody.trim(),
        coverImage: editCover.trim(),
      });
      setArticle({ ...article, ...res.data });
      setEditOpen(false);
      toast.success("Статья обновлена");
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const removeArticle = async () => {
    if (!article) return;
    if (!confirm("Удалить статью безвозвратно?")) return;
    try {
      await api.delete(`/api/articles/${article.id}`);
      toast.success("Статья удалена");
      router.push("/articles");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  if (loading) {
    return (
      <div className="max-w-[900px] mx-auto px-3 sm:px-4 py-5 space-y-4">
        <div className="h-64 rounded-card bg-bg-card border border-border animate-pulse" />
        <div className="h-8 w-2/3 rounded bg-bg-card animate-pulse" />
        <div className="h-40 rounded-card bg-bg-card animate-pulse" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-[900px] mx-auto px-3 sm:px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-text-primary">Статья не найдена</h1>
        <p className="text-sm text-text-muted mt-1">{error}</p>
        <Link href="/articles" className="inline-block mt-4 text-sm font-semibold text-brand hover:underline">
          ← Ко всем статьям
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1080px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/articles"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Все статьи
      </Link>

      <div className="grid lg:grid-cols-12 gap-5">
        <article className="lg:col-span-8">
          <Card hover={false} className="overflow-hidden">
            {article.coverImage && (
              <div className="h-56 sm:h-72 overflow-hidden bg-bg-card-hover">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5 sm:p-7">
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary leading-tight">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-4 pb-4 border-b border-border">
                <Link href={`/profile/${article.authorId}`} className="flex items-center gap-2.5">
                  <Avatar src={article.authorAvatar} fallback={article.authorName} size="md" />
                  <div>
                    <p className="text-sm font-semibold text-text-primary hover:text-brand">
                      {article.authorName}
                    </p>
                    <p className="text-[11px] text-text-muted">
                      {article.authorHeadline || "Автор ProLink"}
                    </p>
                  </div>
                </Link>
                <div className="ml-auto text-[11px] text-text-muted flex items-center gap-2">
                  <span>{timeAgoLabel(article.createdAt)}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {article.readingTime || 1} мин чтения
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <ContentBody content={article.body} />
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-border">
                <button
                  onClick={toggleLike}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    article.userLiked
                      ? "bg-rose-500/10 border-rose-500/40 text-rose-500"
                      : "border-border text-text-secondary hover:border-rose-500/40 hover:text-rose-500"
                  }`}
                >
                  <Heart size={14} fill={article.userLiked ? "currentColor" : "none"} />
                  Нравится · {article.likes || 0}
                </button>
                <button
                  onClick={toggleSave}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    article.userSaved
                      ? "bg-brand/10 border-brand/40 text-brand"
                      : "border-border text-text-secondary hover:border-brand/40 hover:text-brand"
                  }`}
                >
                  <Bookmark size={14} fill={article.userSaved ? "currentColor" : "none"} />
                  {article.userSaved ? "Сохранено" : "Сохранить"}
                </button>
                <button
                  onClick={copyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-border text-text-secondary hover:border-brand/40 hover:text-brand transition-colors"
                >
                  <Link2 size={14} /> Поделиться
                </button>
                {article.isOwn && (
                  <div className="ml-auto flex gap-2">
                    <Button size="sm" variant="outline" onClick={openEdit}>
                      <Edit3 size={13} /> Редактировать
                    </Button>
                    <Button size="sm" variant="danger" onClick={removeArticle}>
                      <Trash2 size={13} /> Удалить
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card hover={false} className="mt-4">
            <div className="p-5">
              <h2 className="text-base font-semibold text-text-primary flex items-center gap-2 mb-4">
                <MessageCircle size={17} className="text-brand" /> Комментарии (
                {(article.comments || []).length})
              </h2>

              <form onSubmit={addComment} className="flex items-start gap-2.5 mb-5">
                <Avatar
                  src={user?.avatarUrl}
                  fallback={`${user?.firstName || "Я"}`}
                  size="sm"
                />
                <div className="flex-1 flex items-center gap-2 border border-border rounded-full px-3 py-2 bg-bg-card focus-within:border-brand transition-colors">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Добавьте комментарий…"
                    className="flex-1 bg-transparent text-sm outline-none text-text-primary"
                  />
                  <button
                    type="submit"
                    disabled={sending || !commentText.trim()}
                    className="text-brand disabled:opacity-40"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </form>

              {(article.comments || []).length === 0 ? (
                <p className="text-sm text-text-muted text-center py-6">
                  Пока нет комментариев. Будьте первым!
                </p>
              ) : (
                <div className="space-y-4">
                  {(article.comments || []).map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Link href={`/profile/${c.authorId}`}>
                        <Avatar src={c.authorAvatar} fallback={c.authorName} size="sm" />
                      </Link>
                      <div className="flex-1 bg-bg-card-hover/60 border border-border rounded-2xl rounded-tl-sm px-3.5 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/profile/${c.authorId}`}
                            className="text-xs font-semibold text-text-primary hover:text-brand"
                          >
                            {c.authorName}
                          </Link>
                          <span className="text-[10px] text-text-muted">
                            {timeAgoLabel(c.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-text-secondary mt-1 whitespace-pre-wrap break-words">
                          {c.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </article>

        <aside className="lg:col-span-4 space-y-4">
          <Card hover={false}>
            <div className="p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Об авторе
              </h3>
              <div className="flex items-center gap-3 mb-3">
                <Avatar src={article.authorAvatar} fallback={article.authorName} size="lg" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">
                    {article.authorName}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {article.authorHeadline || "Автор ProLink"}
                  </p>
                </div>
              </div>
              <Link
                href={`/profile/${article.authorId}`}
                className="block text-center text-xs font-semibold text-brand border border-brand/40 rounded-full py-2 hover:bg-brand/5 transition-colors"
              >
                Открыть профиль
              </Link>
            </div>
          </Card>

          {related.length > 0 && (
            <Card hover={false}>
              <div className="p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Другие статьи
                </h3>
                <div className="space-y-3">
                  {related.map((r) => (
                    <Link
                      key={r.id}
                      href={`/articles/${r.id}`}
                      className="flex gap-3 group"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-bg-card-hover shrink-0">
                        {r.coverImage ? (
                          <img src={r.coverImage} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-brand/20 to-premium/20" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-text-primary line-clamp-2 group-hover:text-brand transition-colors">
                          {r.title}
                        </p>
                        <p className="text-[10px] text-text-muted mt-1">{r.authorName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </aside>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Редактировать статью" size="lg">
        <div className="space-y-3">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Заголовок"
            className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg-card text-text-primary outline-none focus:border-brand"
          />
          <input
            value={editCover}
            onChange={(e) => setEditCover(e.target.value)}
            placeholder="Ссылка на обложку (необязательно)"
            className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg-card text-text-primary outline-none focus:border-brand"
          />
          <textarea
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            rows={12}
            placeholder="Текст статьи…"
            className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg-card text-text-primary outline-none focus:border-brand resize-y"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              <X size={14} /> Отмена
            </Button>
            <Button loading={saving} onClick={saveEdit}>
              Сохранить
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
