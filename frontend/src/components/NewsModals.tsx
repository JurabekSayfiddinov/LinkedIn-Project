"use client";

import { useEffect, useState, useRef } from "react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import {
  Heart, Bookmark, Share2, Send, Eye, X, Image as ImageIcon,
  Video, Upload, Trash2, MessageCircle, Clock,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import { Button, Chip } from "@/components/ui";
import toast from "react-hot-toast";

export interface NewsItem {
  id: string;
  headline: string;
  summary?: string;
  content?: string;
  coverImage?: string;
  videoUrl?: string;
  author?: string;
  authorId?: string;
  authorAvatar?: string;
  readers?: number;
  timeAgo?: string;
  topic?: string;
  createdAt: string;
  likes?: number;
  userLiked?: boolean;
  userSaved?: boolean;
  isOwn?: boolean;
}

export function timeAgoLabel(dateStr: string, fallback = "") {
  try {
    return formatDistanceToNow(new Date(dateStr), { locale: ru, addSuffix: true });
  } catch {
    return fallback;
  }
}

export function stripHtml(html: string) {
  return (html || "")
    .replace(/<\/(p|h[1-6]|li|div)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

export function ContentBody({ content }: { content: string }) {
  const clean = stripHtml(content);
  const paragraphs = clean.split(/\n+/).filter((p) => p.trim());
  if (!paragraphs.length) return null;
  return (
    <div className="space-y-3">
      {paragraphs.map((p, i) => (
        <p key={i} className="text-sm leading-relaxed text-text-secondary">
          {p}
        </p>
      ))}
    </div>
  );
}

export function NewsDetailModal({
  newsId,
  open,
  onClose,
  onChanged,
}: {
  newsId: string | null;
  open: boolean;
  onClose: () => void;
  onChanged?: (news: NewsItem) => void;
}) {
  const user = useAuthStore((s) => s.user);
  const [item, setItem] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open || !newsId) return;
    let cancelled = false;
    setLoading(true);
    setItem(null);
    api
      .get(`/api/news/${newsId}`)
      .then((res) => {
        if (!cancelled) setItem(res.data);
      })
      .catch(() => toast.error("Не удалось загрузить новость"))
      .finally(() => !cancelled && setLoading(false));
    api
      .get(`/api/news/${newsId}/comments`)
      .then((res) => !cancelled && setComments(res.data || []))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, newsId]);

  const toggleLike = async () => {
    if (!item) return;
    try {
      const res = await api.post(`/api/news/${item.id}/like`);
      const updated = {
        ...item,
        userLiked: res.data.liked,
        likes: res.data.likes,
      };
      setItem(updated);
      onChanged?.(updated);
    } catch {
      toast.error("Ошибка");
    }
  };

  const toggleSave = async () => {
    if (!item) return;
    try {
      const res = await api.post(`/api/news/${item.id}/save`);
      const updated = { ...item, userSaved: res.data.saved };
      setItem(updated);
      onChanged?.(updated);
      toast.success(res.data.saved ? "Сохранено в отслеживаемые" : "Удалено из сохранённых");
    } catch {
      toast.error("Ошибка");
    }
  };

  const share = async () => {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/news?id=${item.id}`);
      toast.success("Ссылка скопирована");
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  const sendComment = async () => {
    if (!item || !commentText.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/api/news/${item.id}/comments`, {
        text: commentText.trim(),
      });
      setComments((prev) => [...prev, res.data]);
      setCommentText("");
    } catch {
      toast.error("Не удалось отправить комментарий");
    } finally {
      setSending(false);
    }
  };

  const deleteComment = async (id: string) => {
    try {
      await api.delete(`/api/news/comments/${id}`);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch {
      toast.error("Ошибка");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="LinkedIn News" size="lg">
      {loading || !item ? (
        <div className="py-16 flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-border border-t-brand animate-spin" />
          <span className="text-sm text-text-muted">Загрузка новости…</span>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-text-muted flex-wrap">
            {item.topic && (
              <Chip className="!py-0.5 !px-2 text-[11px]">{item.topic}</Chip>
            )}
            <span>{item.author || "LinkedIn Newsroom"}</span>
            <span>·</span>
            <span>{timeAgoLabel(item.createdAt, item.timeAgo || "")}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Eye size={12} /> {item.readers || 0}
            </span>
          </div>

          <h2 className="text-xl font-bold text-text-primary leading-snug">
            {item.headline}
          </h2>

          {item.coverImage && (
            <img
              src={item.coverImage}
              alt={item.headline}
              className="w-full max-h-80 object-cover rounded-xl border border-border"
            />
          )}

          {item.videoUrl && (
            <video src={item.videoUrl} controls className="w-full rounded-xl border border-border max-h-96 bg-black" />
          )}

          {item.summary && (
            <p className="text-sm font-medium text-text-primary/80 border-l-2 border-brand pl-3">
              {item.summary}
            </p>
          )}

          <ContentBody content={item.content || ""} />

          <div className="flex items-center gap-2 pt-3 border-t border-border">
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-colors ${
                item.userLiked
                  ? "bg-red-50 dark:bg-red-500/10 text-red-600"
                  : "text-text-secondary hover:bg-bg-card-hover"
              }`}
            >
              <Heart size={16} fill={item.userLiked ? "currentColor" : "none"} />
              {item.likes || 0}
            </button>
            <button
              onClick={toggleSave}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-colors ${
                item.userSaved
                  ? "bg-brand/10 text-brand"
                  : "text-text-secondary hover:bg-bg-card-hover"
              }`}
            >
              <Bookmark size={16} fill={item.userSaved ? "currentColor" : "none"} />
              {item.userSaved ? "Отслеживается" : "Отслеживать"}
            </button>
            <button
              onClick={share}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-text-secondary hover:bg-bg-card-hover transition-colors"
            >
              <Share2 size={16} /> Поделиться
            </button>
          </div>

          <div className="pt-3 border-t border-border space-y-3">
            <h4 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
              <MessageCircle size={15} /> Комментарии ({comments.length})
            </h4>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2.5">
                  <Avatar src={c.authorAvatar || undefined} fallback={c.authorName?.[0] || "U"} size="sm" />
                  <div className="flex-1 bg-bg-card-hover rounded-xl px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-text-primary">{c.authorName}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-text-muted">{timeAgoLabel(c.createdAt)}</span>
                        {c.authorId === user?.id && (
                          <button
                            onClick={() => deleteComment(c.id)}
                            className="text-text-muted hover:text-red-500"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-text-secondary mt-0.5">{c.text}</p>
                  </div>
                </div>
              ))}
              {comments.length === 0 && (
                <p className="text-xs text-text-muted">Комментариев пока нет.</p>
              )}
            </div>
            <div className="flex gap-2">
              <Avatar src={user?.avatarUrl || undefined} fallback={user?.firstName?.[0] || "U"} size="sm" />
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendComment();
                  }
                }}
                placeholder="Написать комментарий…"
                className="flex-1 border border-border rounded-full px-3 py-2 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
              />
              <Button size="sm" onClick={sendComment} disabled={!commentText.trim() || sending}>
                <Send size={14} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

const TOPICS = ["Технологии", "Бизнес и экономика", "Образование", "Карьера и работа", "Здоровье"];

export function CreateNewsModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (item: NewsItem) => void;
}) {
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [uploading, setUploading] = useState<"image" | "video" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setHeadline("");
      setSummary("");
      setTopic(TOPICS[0]);
      setContent("");
      setCoverImage("");
      setVideoUrl("");
    }
  }, [open]);

  const uploadFile = async (file: File, kind: "image" | "video") => {
    if (!file) return;
    setUploading(kind);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/api/upload", fd);
      if (kind === "image") setCoverImage(res.data.url);
      else setVideoUrl(res.data.url);
      toast.success(kind === "image" ? "Фото загружено" : "Видео загружено");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка загрузки");
    } finally {
      setUploading(null);
    }
  };

  const submit = async () => {
    if (!headline.trim()) {
      toast.error("Введите заголовок");
      return;
    }
    if (!content.trim() && !coverImage && !videoUrl) {
      toast.error("Добавьте текст, фото или видео");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/api/news", {
        headline,
        summary,
        topic,
        content,
        coverImage,
        videoUrl,
      });
      toast.success("Новость опубликована 🎉");
      onCreated?.(res.data);
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка публикации");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Добавить новость" size="lg">
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Заголовок</label>
          <input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="О чём новость?"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Тема</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
            >
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Краткое описание</label>
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="1–2 предложения"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Текст новости / статья</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            placeholder="Напишите текст новости или статьи…"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none resize-y"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="border border-border rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
              <ImageIcon size={14} /> Фото
            </p>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "image")}
            />
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => imageInputRef.current?.click()}
              disabled={uploading === "image"}
            >
              <Upload size={13} /> {uploading === "image" ? "Загрузка…" : "Загрузить фото"}
            </Button>
            <input
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="или вставьте URL фото"
              className="w-full border border-border rounded-lg px-2.5 py-2 text-xs bg-bg-card focus:border-brand outline-none"
            />
            {coverImage && (
              <div className="relative">
                <img src={coverImage} alt="preview" className="w-full h-24 object-cover rounded-lg" />
                <button
                  onClick={() => setCoverImage("")}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="border border-border rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
              <Video size={14} /> Видео
            </p>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "video")}
            />
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => videoInputRef.current?.click()}
              disabled={uploading === "video"}
            >
              <Upload size={13} /> {uploading === "video" ? "Загрузка…" : "Загрузить видео"}
            </Button>
            <input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="или вставьте URL видео"
              className="w-full border border-border rounded-lg px-2.5 py-2 text-xs bg-bg-card focus:border-brand outline-none"
            />
            {videoUrl && (
              <div className="relative">
                <video src={videoUrl} className="w-full h-24 object-cover rounded-lg bg-black" controls />
                <button
                  onClick={() => setVideoUrl("")}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={submit} loading={submitting}>
            Опубликовать
          </Button>
        </div>
      </div>
    </Modal>
  );
}
