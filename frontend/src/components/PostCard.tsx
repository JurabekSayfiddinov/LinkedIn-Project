"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import {
  Globe, MoreHorizontal, X, MessageCircle, Repeat2, Send, Bookmark,
  ThumbsUp, ChevronDown, Trash2, EyeOff, Link2, Heart, Loader2, FileText,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { api } from "@/lib/api";
import Avatar from "@/components/ui/Avatar";
import { Button } from "@/components/ui";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";

type ReactionType = "Like" | "Celebrate" | "Support" | "Love" | "Insightful" | "Funny";

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: "Like", emoji: "👍", label: "Нравится" },
  { type: "Celebrate", emoji: "🎉", label: "Праздную" },
  { type: "Support", emoji: "🤝", label: "Поддерживаю" },
  { type: "Love", emoji: "❤️", label: "Люблю" },
  { type: "Insightful", emoji: "💡", label: "Полезно" },
  { type: "Funny", emoji: "😄", label: "Смешно" },
];

function timeAgo(dateStr: string) {
  try {
    return formatDistanceToNow(new Date(dateStr), { locale: ru, addSuffix: true });
  } catch {
    return dateStr || "";
  }
}

function reactionCount(post: any) {
  const fromReactions = Object.values(post.reactions || {}).reduce(
    (sum: number, users: any) => sum + (Array.isArray(users) ? users.length : 0),
    0
  );
  return fromReactions || (post.likes || []).length;
}

interface Props {
  post: any;
  user: any;
  followed?: boolean;
  onToggleFollow?: (authorId: string) => void;
  onUpdatePost: (id: string, patch: any) => void;
  onRemovePost: (id: string) => void;
}

export default function PostCard({
  post,
  user,
  followed = false,
  onToggleFollow,
  onUpdatePost,
  onRemovePost,
}: Props) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [reactionOpen, setReactionOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const reactionRef = useRef<HTMLDivElement>(null);

  const text = post.text || "";
  const isLong = text.length > 220;
  const isOwn = post.authorId === user?.id;
  const isFollowingAuthor =
    followed ||
    (Array.isArray(post.followedBy) && post.followedBy.includes(user?.id));

  const reactions = post.reactions || {};
  const myReaction: ReactionType | null = (() => {
    for (const [type, users] of Object.entries(reactions)) {
      if ((users as string[] | undefined)?.includes(user?.id)) return type as ReactionType;
    }
    return null;
  })();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (reactionRef.current && !reactionRef.current.contains(e.target as Node)) {
        setReactionOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const react = async (type: ReactionType) => {
    try {
      const res = await api.post(`/api/posts/${post.id}/react`, { type });
      const updated = res.data.post;
      if (updated) {
        onUpdatePost(post.id, {
          reactions: updated.reactions,
          likes: updated.likes,
          userReaction: updated.userReaction,
          userLiked: updated.userLiked,
        });
      } else {
        onUpdatePost(post.id, { reactions: res.data.reactions, likes: res.data.likes });
      }
      setReactionOpen(false);
    } catch {
      toast.error("Не удалось добавить реакцию");
    }
  };

  const repost = async () => {
    try {
      const res = await api.post(`/api/posts/${post.id}/repost`);
      onUpdatePost(post.id, { reposts: res.data.reposts });
      toast.success("Репост опубликован");
    } catch {
      toast.error("Ошибка");
    }
  };

  const toggleSave = async () => {
    try {
      const res = await api.post(`/api/posts/${post.id}/save`);
      onUpdatePost(post.id, { userSaved: res.data.saved });
      toast.success(res.data.saved ? "Сохранено" : "Удалено из сохранённых");
    } catch {
      toast.error("Ошибка");
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/feed#post-${post.id}`);
      toast.success("Ссылка скопирована");
      setMenuOpen(false);
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  const hidePost = async () => {
    setMenuOpen(false);
    try {
      await api.post(`/api/posts/${post.id}/hide`);
      onRemovePost(post.id);
      toast.success("Публикация скрыта");
    } catch {
      toast.error("Ошибка");
    }
  };

  const deletePost = async () => {
    setMenuOpen(false);
    if (!window.confirm("Удалить публикацию?")) return;
    try {
      await api.delete(`/api/posts/${post.id}`);
      onRemovePost(post.id);
      toast.success("Публикация удалена");
    } catch {
      toast.error("Ошибка удаления");
    }
  };

  const toggleComments = async () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    if (next && !commentsLoaded) {
      setLoadingComments(true);
      try {
        const res = await api.get(`/api/posts/${post.id}/comments`);
        setComments(res.data || []);
        setCommentsLoaded(true);
      } catch {
        toast.error("Не удалось загрузить комментарии");
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const sendComment = async () => {
    if (!newComment.trim()) return;
    setSendingComment(true);
    try {
      const res = await api.post(`/api/posts/${post.id}/comments`, {
        text: newComment.trim(),
      });
      setComments((prev) => [...prev, { ...res.data, userLiked: false }]);
      setNewComment("");
      onUpdatePost(post.id, { commentsCount: (post.commentsCount || 0) + 1 });
    } catch {
      toast.error("Не удалось отправить комментарий");
    } finally {
      setSendingComment(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      await api.delete(`/api/posts/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      onUpdatePost(post.id, {
        commentsCount: Math.max(0, (post.commentsCount || 1) - 1),
      });
    } catch {
      toast.error("Ошибка");
    }
  };

  const likeComment = async (commentId: string) => {
    try {
      const res = await api.post(`/api/posts/comments/${commentId}/like`);
      setComments((prev) =>
        prev.map((c) => {
          if (c.id !== commentId) return c;
          const likes: string[] = c.likes || [];
          return {
            ...c,
            userLiked: res.data.liked,
            likes: res.data.liked
              ? [...likes, user.id]
              : likes.filter((id) => id !== user.id),
          };
        })
      );
    } catch {
      toast.error("Ошибка");
    }
  };

  const onEmoji = (e: EmojiClickData) => {
    setNewComment((t) => t + e.emoji);
    setEmojiOpen(false);
  };

  const images: string[] = post.images || [];

  return (
    <motion.article
      id={`post-${post.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="bg-bg-card border border-border shadow-card rounded-card overflow-visible"
    >
      {/* Company header */}
      {post.companyLogo && (
        <div className="flex items-start gap-3 p-4 pb-0">
          <img
            src={post.companyLogo}
            alt=""
            className="w-9 h-9 rounded-lg object-cover bg-bg-card-hover"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text-primary">{post.authorName}</p>
            <p className="text-[11px] text-text-muted flex items-center gap-1">
              {timeAgo(post.createdAt)} · <Globe size={11} />
            </p>
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Author row */}
        <div className="flex items-start gap-3">
          <Link href={`/profile/${post.authorId}`} className="shrink-0">
            <Avatar
              src={post.authorAvatar || undefined}
              fallback={post.authorName?.[0] || "U"}
              size="md"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link
                href={`/profile/${post.authorId}`}
                className="text-sm font-semibold text-text-primary hover:text-brand hover:underline truncate"
              >
                {post.authorName}
              </Link>
              {post.isCompany && (
                <span className="text-[11px] text-brand" title="Официальная страница">✓</span>
              )}
              <span className="text-xs text-text-muted">· {timeAgo(post.createdAt)}</span>
              <Globe size={11} className="text-text-muted" />
            </div>
            <p className="text-xs text-text-secondary truncate">{post.headline || ""}</p>
          </div>

          {!isOwn && !post.isCompany && (
            <button
              onClick={() => onToggleFollow?.(post.authorId)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0 ${
                isFollowingAuthor
                  ? "text-brand border-brand bg-brand/5"
                  : "text-brand border-brand hover:bg-brand/5"
              }`}
            >
              {isFollowingAuthor ? "✓ Отслеживается" : "+ Отслеживать"}
            </button>
          )}

          <div ref={menuRef} className="relative shrink-0">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="p-1.5 rounded-full text-text-muted hover:bg-bg-card-hover hover:text-text-primary transition-colors"
            >
              <MoreHorizontal size={18} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-bg-card border border-border rounded-card shadow-card-hover py-1 z-30 animate-in zoom-in">
                <button
                  onClick={copyLink}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:bg-bg-card-hover"
                >
                  <Link2 size={14} /> Копировать ссылку
                </button>
                <button
                  onClick={hidePost}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:bg-bg-card-hover"
                >
                  <EyeOff size={14} /> Скрыть публикацию
                </button>
                {isOwn && (
                  <button
                    onClick={deletePost}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <Trash2 size={14} /> Удалить
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Text */}
        {text && (
          <div className="mt-3 text-sm text-text-primary leading-relaxed whitespace-pre-wrap break-words">
            {isLong && !expanded ? (
              <>
                {text.slice(0, 220)}…
                <button
                  onClick={() => setExpanded(true)}
                  className="ml-1 text-brand font-medium hover:underline"
                >
                  развернуть
                </button>
              </>
            ) : (
              <>
                {text}
                {isLong && (
                  <button
                    onClick={() => setExpanded(false)}
                    className="ml-1 text-brand font-medium hover:underline"
                  >
                    свернуть
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Article link */}
        {post.articleId && (
          <button
            onClick={() => router.push(`/articles/${post.articleId}`)}
            className="mt-3 w-full flex items-center gap-3 p-3 rounded-xl border border-brand/25 bg-brand/5 hover:bg-brand/10 transition-colors text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-brand/15 text-brand flex items-center justify-center shrink-0">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand">Читать статью</p>
              <p className="text-xs text-text-muted">Полный текст на ProLink</p>
            </div>
          </button>
        )}

        {/* Images */}
        {images.length > 0 && (
          <div
            className={`mt-3 grid gap-1.5 rounded-xl overflow-hidden ${
              images.length === 1 ? "grid-cols-1" : "grid-cols-2"
            }`}
          >
            {images.slice(0, 4).map((img, i) => (
              <button
                key={`${img}-${i}`}
                onClick={() => setLightbox(i)}
                className={`relative overflow-hidden group ${
                  images.length === 1 ? "" : images.length === 3 && i === 0 ? "row-span-2" : ""
                }`}
              >
                <img
                  src={img}
                  alt={`Фото ${i + 1}`}
                  className={`w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                    images.length === 1 ? "max-h-[420px]" : "h-48"
                  }`}
                />
                {i === 3 && images.length > 4 && (
                  <span className="absolute inset-0 bg-black/50 text-white flex items-center justify-center text-lg font-bold">
                    +{images.length - 4}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Video */}
        {post.videoUrl && (
          <div className="mt-3 rounded-xl overflow-hidden border border-border bg-black">
            <video src={post.videoUrl} controls className="w-full max-h-[480px]" />
          </div>
        )}

        {/* Stats */}
        {(reactionCount(post) > 0 || post.commentsCount > 0 || post.reposts > 0) && (
          <div className="flex items-center justify-between mt-3 text-xs text-text-muted">
            <div className="flex items-center gap-1">
              {Object.entries(reactions)
                .filter(([, users]) => (users as string[])?.length)
                .slice(0, 3)
                .map(([type]) => (
                  <span key={type} className="text-sm leading-none">
                    {REACTIONS.find((r) => r.type === type)?.emoji || "👍"}
                  </span>
                ))}
              <span className="ml-1">{reactionCount(post)}</span>
            </div>
            <div className="flex items-center gap-3">
              {post.commentsCount > 0 && (
                <button onClick={toggleComments} className="hover:text-brand hover:underline">
                  {post.commentsCount} комментариев
                </button>
              )}
              {post.reposts > 0 && <span>{post.reposts} репост</span>}
            </div>
          </div>
        )}

        {/* Action bar */}
        <div className="border-t border-border mt-3 pt-2 flex items-center justify-between gap-1">
          <div ref={reactionRef} className="relative flex items-center">
            <button
              onClick={() => react(myReaction || "Like")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                myReaction
                  ? "text-brand bg-brand/10"
                  : "text-text-secondary hover:bg-bg-card-hover hover:text-text-primary"
              }`}
            >
              <span className="text-base leading-none">
                {myReaction
                  ? REACTIONS.find((r) => r.type === myReaction)?.emoji
                  : "👍"}
              </span>
              {myReaction
                ? REACTIONS.find((r) => r.type === myReaction)?.label
                : "Нравится"}
            </button>
            <button
              onClick={() => setReactionOpen((v) => !v)}
              className="p-1 -ml-1 rounded-full text-text-muted hover:bg-bg-card-hover"
              aria-label="Выбрать реакцию"
            >
              <ChevronDown size={13} />
            </button>

            <AnimatePresence>
              {reactionOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  className="absolute bottom-full left-0 mb-2 bg-bg-card border border-border rounded-full shadow-card-hover px-1.5 py-1 flex items-center gap-0.5 z-30"
                >
                  {REACTIONS.map((r) => (
                    <button
                      key={r.type}
                      onClick={() => react(r.type)}
                      title={r.label}
                      className={`w-9 h-9 flex items-center justify-center text-lg rounded-full hover:scale-125 transition-transform ${
                        myReaction === r.type ? "bg-brand/10 ring-1 ring-brand/40" : ""
                      }`}
                    >
                      {r.emoji}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={toggleComments}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:bg-bg-card-hover hover:text-text-primary transition-colors"
          >
            <MessageCircle size={16} /> Комментарий
          </button>
          <button
            onClick={repost}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:bg-bg-card-hover hover:text-text-primary transition-colors"
          >
            <Repeat2 size={16} /> Репост
          </button>
          <button
            onClick={copyLink}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:bg-bg-card-hover hover:text-text-primary transition-colors"
            title="Поделиться"
          >
            <Send size={16} />
            <span className="hidden sm:inline">Отправить</span>
          </button>
          <button
            onClick={toggleSave}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              post.userSaved
                ? "text-brand bg-brand/10"
                : "text-text-secondary hover:bg-bg-card-hover hover:text-text-primary"
            }`}
            title="Сохранить"
          >
            <Bookmark size={16} fill={post.userSaved ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Comments */}
        <AnimatePresence>
          {commentsOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="border-t border-border mt-2 pt-3 space-y-3">
                {loadingComments ? (
                  <div className="flex justify-center py-4">
                    <Loader2 size={18} className="animate-spin text-brand" />
                  </div>
                ) : comments.length === 0 ? (
                  <p className="text-xs text-text-muted text-center py-2">
                    Будьте первым, кто прокомментирует
                  </p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Link href={`/profile/${c.authorId}`} className="shrink-0">
                        <Avatar
                          src={c.authorAvatar || undefined}
                          fallback={c.authorName?.[0] || "U"}
                          size="sm"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="bg-bg-card-hover rounded-2xl rounded-tl-sm px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              href={`/profile/${c.authorId}`}
                              className="text-xs font-semibold text-text-primary hover:underline"
                            >
                              {c.authorName}
                            </Link>
                            <span className="text-[10px] text-text-muted shrink-0">
                              {timeAgo(c.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-text-secondary mt-0.5 break-words whitespace-pre-wrap">
                            {c.text}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 mt-1 ml-2">
                          <button
                            onClick={() => likeComment(c.id)}
                            className={`flex items-center gap-1 text-[11px] font-medium transition-colors ${
                              c.userLiked ||
                              (c.likes || []).includes(user?.id)
                                ? "text-brand"
                                : "text-text-muted hover:text-brand"
                            }`}
                          >
                            <Heart
                              size={12}
                              fill={
                                c.userLiked || (c.likes || []).includes(user?.id)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                            {(c.likes || []).length > 0 && (c.likes || []).length}
                          </button>
                          {c.authorId === user?.id && (
                            <button
                              onClick={() => deleteComment(c.id)}
                              className="text-[11px] text-text-muted hover:text-red-500"
                            >
                              Удалить
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* Add comment */}
                <div className="flex items-start gap-2.5 pt-2 border-t border-border">
                  <Avatar
                    src={user?.avatarUrl || undefined}
                    fallback={user?.firstName?.[0] || "U"}
                    size="sm"
                  />
                  <div className="flex-1 relative">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                          e.preventDefault();
                          sendComment();
                        }
                      }}
                      placeholder="Добавьте комментарий…"
                      rows={2}
                      className="w-full border border-border rounded-2xl px-3 py-2 pr-20 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none resize-none"
                    />
                    <div className="absolute right-2 bottom-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEmojiOpen((v) => !v)}
                        className="p-1 rounded-full text-text-muted hover:bg-bg-card-hover text-sm"
                      >
                        😀
                      </button>
                      <button
                        onClick={sendComment}
                        disabled={!newComment.trim() || sendingComment}
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-brand rounded-full hover:bg-brand-dark disabled:opacity-40 transition-colors"
                      >
                        {sendingComment ? "…" : "Отправить"}
                      </button>
                    </div>
                    {emojiOpen && (
                      <div className="absolute z-40 right-0 bottom-full mb-1">
                        <EmojiPicker
                          onEmojiClick={onEmoji}
                          width={280}
                          height={320}
                          previewConfig={{ showPreview: false }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox */}
      <Modal open={lightbox !== null} onClose={() => setLightbox(null)} size="xl">
        {lightbox !== null && images[lightbox] && (
          <div className="relative">
            <img
              src={images[lightbox]}
              alt={`Фото ${lightbox + 1}`}
              className="w-full max-h-[80vh] object-contain rounded-lg bg-black"
            />
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-2 hover:bg-black"
            >
              <X size={18} />
            </button>
            {images.length > 1 && (
              <div className="flex justify-center gap-2 mt-3">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setLightbox(i)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      i === lightbox ? "bg-brand" : "bg-border"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </motion.article>
  );
}
