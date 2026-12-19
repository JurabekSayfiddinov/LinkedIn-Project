"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronRight, Play, Image as ImageIcon, Plus, RotateCw, TrendingUp,
  Users, Eye, Bookmark, Check, ArrowRight, Briefcase, BarChart3,
  Newspaper, Trophy, Sparkles, MapPin, GraduationCap, PenSquare,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import Avatar from "@/components/ui/Avatar";
import { Button, Card, Chip, ProgressBar } from "@/components/ui";
import PostCard from "@/components/PostCard";
import CreatePostModal, { ComposerMode } from "@/components/CreatePostModal";
import PuzzleModal, { Puzzle } from "@/components/PuzzleModal";
import {
  NewsDetailModal, CreateNewsModal, NewsItem, timeAgoLabel,
} from "@/components/NewsModals";
import toast from "react-hot-toast";
import { EMPTY_ILLUSTRATIONS } from "@/components/svg/illustrations";

function greetingText() {
  const h = new Date().getHours();
  if (h < 12) return "Доброе утро";
  if (h < 18) return "Добрый день";
  return "Добрый вечер";
}

const TOPIC_EMOJI: Record<string, string> = {
  "Технологии": "💻",
  "Бизнес и экономика": "📈",
  "Образование": "🎓",
  "Карьера и работа": "💼",
  "Здоровье": "🩺",
};

export default function FeedPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<"recent" | "popular">("recent");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<ComposerMode>("post");

  const [follows, setFollows] = useState<Set<string>>(new Set());
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [connectionsCount, setConnectionsCount] = useState(0);

  const [newsDetailId, setNewsDetailId] = useState<string | null>(null);
  const [newsDetailOpen, setNewsDetailOpen] = useState(false);
  const [createNewsOpen, setCreateNewsOpen] = useState(false);
  const [activePuzzle, setActivePuzzle] = useState<Puzzle | null>(null);
  const [puzzleOpen, setPuzzleOpen] = useState(false);

  const fetchPosts = useCallback(
    async (pageNum: number, append: boolean, sortValue = sort) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const res = await api.get(`/api/posts?sort=${sortValue}&page=${pageNum}`);
        const incoming = res.data.posts || [];
        setPosts((prev) => {
          if (!append) return incoming;
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...incoming.filter((p: any) => !seen.has(p.id))];
        });
        setHasMore(!!res.data.hasMore);
        setPage(pageNum);
      } catch (err: any) {
        setError(err.response?.data?.message || "Не удалось загрузить публикации");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [sort]
  );

  useEffect(() => {
    fetchPosts(1, false, sort);
  }, [sort, fetchPosts]);

  const loadSidebar = useCallback(async () => {
    const results = await Promise.allSettled([
      api.get("/api/follow/me"),
      api.get("/api/users/suggestions"),
      api.get("/api/channels"),
      api.get("/api/news?limit=5"),
      api.get("/api/puzzles"),
      api.get("/api/users/me/analytics"),
      api.get("/api/connections"),
    ]);

    const [followsRes, suggestionsRes, channelsRes, newsRes, puzzlesRes, analyticsRes, connectionsRes] = results;

    if (followsRes.status === "fulfilled") {
      const list = followsRes.status === "fulfilled" ? followsRes.value.data : [];
      setFollows(
        new Set(
          (list || []).map((f: any) => `${f.followType}:${f.followId}`)
        )
      );
    }
    if (suggestionsRes.status === "fulfilled") {
      setSuggestions(suggestionsRes.value.data || []);
    }
    if (channelsRes.status === "fulfilled") {
      setChannels(channelsRes.value.data || []);
    }
    if (newsRes.status === "fulfilled") {
      setNews(newsRes.value.data || []);
    }
    if (puzzlesRes.status === "fulfilled") {
      setPuzzles(puzzlesRes.value.data || []);
    }
    if (analyticsRes.status === "fulfilled") {
      setAnalytics(analyticsRes.value.data);
    }
    if (connectionsRes.status === "fulfilled") {
      setConnectionsCount((connectionsRes.value.data.connections || []).length);
    }
  }, []);

  useEffect(() => {
    loadSidebar();
  }, [loadSidebar]);

  const refreshAll = () => {
    fetchPosts(1, false, sort);
    loadSidebar();
  };

  const updatePost = (id: string, patch: any) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleFollowUser = async (targetId: string) => {
    const key = `user:${targetId}`;
    try {
      const res = await api.post(`/api/follow/user/${targetId}`);
      setFollows((prev) => {
        const next = new Set(prev);
        if (res.data.followed) next.add(key);
        else next.delete(key);
        return next;
      });
      toast.success(res.data.followed ? "Вы отслеживаете пользователя" : "Отслеживание отменено");
    } catch {
      toast.error("Ошибка");
    }
  };

  const toggleFollowChannel = async (slug: string) => {
    const key = `channel:${slug}`;
    try {
      const res = await api.post(`/api/follow/channel/${slug}`);
      setFollows((prev) => {
        const next = new Set(prev);
        if (res.data.followed) next.add(key);
        else next.delete(key);
        return next;
      });
      setChannels((prev) =>
        prev.map((c) =>
          c.slug === slug
            ? { ...c, followers: Math.max(0, (c.followers || 0) + (res.data.followed ? 1 : -1)) }
            : c
        )
      );
      toast.success(res.data.followed ? `Вы подписались на «${slug}»` : "Подписка отменена");
    } catch {
      toast.error("Ошибка");
    }
  };

  const activatePremium = async () => {
    try {
      const res = await api.put("/api/users/me", { premium: true });
      if (res.data?.user) setUser({ ...(user as any), ...res.data.user });
      toast.success("Premium активирован ✨");
    } catch {
      toast.error("Не удалось активировать Premium");
    }
  };

  const handlePuzzleCompleted = (puzzle: Puzzle) => {
    setPuzzles((prev) =>
      prev.map((p) =>
        p.slug === puzzle.slug
          ? {
              ...p,
              completed: true,
              completedBy: [...(p.completedBy || []), user?.id || "me"],
              followers: (p.followers || 0) + 1,
              followed: true,
            }
          : p
      )
    );
  };

  const openComposer = (mode: ComposerMode) => {
    setComposerMode(mode);
    setComposerOpen(true);
  };

  const profileCompletion = useMemo(() => {
    if (!user) return 0;
    const u: any = user;
    const checks = [
      u.firstName, u.lastName, u.headline, u.location, u.about,
      u.avatarUrl, u.school, u.industry,
      (u.skills || []).length > 0,
      (u.experience || []).length > 0,
      (u.education || []).length > 0,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [user]);

  const savedNewsCount = news.filter((n) => n.userSaved).length;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-bg-page">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-4 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* LEFT */}
          <aside className="order-2 lg:order-1 lg:col-span-3 space-y-4">
            <MiniProfileCard
              user={user}
              completion={profileCompletion}
              onUpgrade={activatePremium}
            />
            <AnalyticsCard
              analytics={analytics}
              connections={connectionsCount}
              completion={profileCompletion}
            />
            <PremiumCard onActivate={activatePremium} premium={!!user?.premium} />
          </aside>

          {/* CENTER */}
          <section className="order-1 lg:order-2 lg:col-span-6 space-y-4 min-w-0">
            <ComposerCard user={user} onOpen={openComposer} />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span className="h-px w-8 bg-border" />
                <span>Сортировать по:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as "recent" | "popular")}
                  className="bg-transparent text-xs font-semibold text-text-primary cursor-pointer outline-none border border-border rounded-full px-2.5 py-1 hover:border-brand transition-colors"
                >
                  <option value="recent">Недавние</option>
                  <option value="popular">Популярные</option>
                </select>
              </div>
              <button
                onClick={refreshAll}
                className="flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand px-2.5 py-1.5 rounded-full hover:bg-bg-card-hover transition-colors"
              >
                <RotateCw size={13} className={loading ? "animate-spin" : ""} />
                Обновить
              </button>
            </div>

            <ChannelsRow
              channels={channels}
              follows={follows}
              onToggle={toggleFollowChannel}
            />

            <RecommendedRow
              suggestions={suggestions}
              follows={follows}
              onToggle={toggleFollowUser}
            />

            {loading && posts.length === 0 ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <PostSkeleton key={i} />
                ))}
              </div>
            ) : error && posts.length === 0 ? (
              <Card hover={false}>
                <div className="flex flex-col items-center py-12 text-center px-4">
                  <EMPTY_ILLUSTRATIONS.error />
                  <h3 className="text-base font-semibold text-text-primary mt-3">
                    Не удалось загрузить ленту
                  </h3>
                  <p className="text-sm text-text-muted mt-1 mb-4">{error}</p>
                  <Button onClick={() => fetchPosts(1, false)}>Попробовать снова</Button>
                </div>
              </Card>
            ) : posts.length === 0 ? (
              <Card hover={false}>
                <div className="flex flex-col items-center py-12 text-center px-4">
                  <EMPTY_ILLUSTRATIONS.feed />
                  <h3 className="text-base font-semibold text-text-primary mt-3">
                    В ленте пока пусто
                  </h3>
                  <p className="text-sm text-text-muted mt-1 mb-4">
                    Создайте первую публикацию или пригласите коллег.
                  </p>
                  <Button onClick={() => openComposer("post")}>
                    <Plus size={15} className="mr-1" /> Создать публикацию
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    user={user}
                    followed={follows.has(`user:${post.authorId}`)}
                    onToggleFollow={toggleFollowUser}
                    onUpdatePost={updatePost}
                    onRemovePost={removePost}
                  />
                ))}
              </div>
            )}

            {hasMore && (
              <div className="flex justify-center pt-1">
                <Button
                  variant="outline"
                  onClick={() => fetchPosts(page + 1, true)}
                  loading={loadingMore}
                  className="w-full sm:w-auto"
                >
                  Показать ещё публикации
                </Button>
              </div>
            )}

            {!hasMore && posts.length > 0 && !loading && (
              <div className="text-center py-6">
                <div className="inline-flex items-center gap-2 text-xs text-text-muted bg-bg-card border border-border rounded-full px-4 py-2">
                  <Check size={14} className="text-green-500" />
                  Вы посмотрели все свежие публикации
                </div>
              </div>
            )}
          </section>

          {/* RIGHT */}
          <aside className="order-3 lg:col-span-3 space-y-4">
            <NewsCard
              news={news}
              savedCount={savedNewsCount}
              onOpen={(id) => {
                setNewsDetailId(id);
                setNewsDetailOpen(true);
              }}
              onCreate={() => setCreateNewsOpen(true)}
            />
            <PuzzlesCard
              puzzles={puzzles}
              onOpen={(p) => {
                setActivePuzzle(p);
                setPuzzleOpen(true);
              }}
            />
            <AdCard />
            <FooterLinks />
          </aside>
        </div>
      </div>

      {/* Modals */}
      <CreatePostModal
        open={composerOpen}
        initialMode={composerMode}
        onClose={() => setComposerOpen(false)}
        onPostCreated={() => {
          fetchPosts(1, false);
          loadSidebar();
        }}
        onArticleCreated={() => {
          fetchPosts(1, false);
        }}
      />

      <NewsDetailModal
        newsId={newsDetailId}
        open={newsDetailOpen}
        onClose={() => setNewsDetailOpen(false)}
        onChanged={(updated) => {
          setNews((prev) =>
            prev.map((n) => (n.id === updated.id ? { ...n, ...updated } : n))
          );
        }}
      />

      <CreateNewsModal
        open={createNewsOpen}
        onClose={() => setCreateNewsOpen(false)}
        onCreated={(item) => {
          setNews((prev) => [item, ...prev].slice(0, 5));
        }}
      />

      <PuzzleModal
        open={puzzleOpen}
        onClose={() => setPuzzleOpen(false)}
        puzzle={activePuzzle}
        onCompleted={handlePuzzleCompleted}
      />
    </div>
  );
}

/* ================= Sidebar ================= */

function MiniProfileCard({
  user,
  completion,
  onUpgrade,
}: {
  user: any;
  completion: number;
  onUpgrade: () => void;
}) {
  return (
    <Card hover={false} className="overflow-hidden">
      <div className="relative h-24 bg-gradient-to-br from-brand via-[#1f4e8c] to-premium overflow-hidden">
        <div className="absolute -top-10 -left-6 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-12 right-0 w-36 h-36 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 75% 60%, white 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }} />
      </div>
      <div className="px-4 pb-4">
        <div className="-mt-9 mb-2 flex justify-center">
          <Link href={user ? `/profile/${user.id}` : "/login"} className="relative group">
            <div className="w-20 h-20 rounded-full border-4 border-bg-card shadow-card overflow-hidden bg-bg-card group-hover:ring-2 group-hover:ring-brand/40 transition-all">
              <Avatar
                src={user?.avatarUrl || undefined}
                fallback={user?.firstName?.[0] || "U"}
                size="xl"
                className="!w-20 !h-20 !border-0"
              />
            </div>
            {user?.openToWork && (
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-bg-card" />
            )}
          </Link>
        </div>
        <div className="text-center">
          <Link
            href={user ? `/profile/${user.id}` : "/login"}
            className="inline-flex items-center gap-1.5 text-base font-bold text-text-primary hover:text-brand transition-colors"
          >
            {user?.firstName} {user?.lastName}
            {user?.verified && (
              <span className="text-brand text-xs" title="Подтверждённый профиль">✓</span>
            )}
          </Link>
          <p className="text-xs text-text-secondary mt-0.5 line-clamp-2">
            {user?.headline || "Добавьте заголовок профиля"}
          </p>
          {user?.location && (
            <p className="text-[11px] text-text-muted mt-1 flex items-center justify-center gap-1">
              <MapPin size={11} /> {user.location}
            </p>
          )}
          {user?.school && (
            <p className="text-[11px] text-text-muted mt-1 flex items-center justify-center gap-1">
              <GraduationCap size={12} /> {user.school}
            </p>
          )}
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] text-text-muted mb-1">
            <span>Заполненность профиля</span>
            <span className="font-semibold text-brand">{completion}%</span>
          </div>
          <ProgressBar value={completion} color={completion >= 80 ? "success" : "brand"} className="h-1.5" />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href={user ? `/profile/${user.id}` : "/login"}
            className="text-center text-xs font-semibold text-brand border border-brand/40 rounded-full py-1.5 hover:bg-brand/5 transition-colors"
          >
            Мой профиль
          </Link>
          <button
            onClick={onUpgrade}
            className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-full py-1.5 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors"
          >
            ✨ Premium
          </button>
        </div>
      </div>
    </Card>
  );
}

function AnalyticsCard({
  analytics,
  connections,
  completion,
}: {
  analytics: any;
  connections: number;
  completion: number;
}) {
  const stats = [
    { label: "Контакты", value: connections, icon: Users },
    { label: "Просмотры", value: analytics?.profileViews ?? 0, icon: Eye },
    { label: "Показы", value: analytics?.postImpressions ?? 0, icon: TrendingUp },
  ];
  return (
    <Card hover={false}>
      <Link href="/analytics" className="block p-4 group">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
            <BarChart3 size={15} className="text-brand" /> Аналитика профиля
          </h4>
          <ChevronRight size={15} className="text-text-muted group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
        </div>
        <div className="space-y-2.5">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center justify-between">
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <s.icon size={13} className="text-text-muted" /> {s.label}
              </span>
              <span className="text-sm font-bold text-text-primary">{s.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-border">
          <ProgressBar value={completion} color="brand" className="h-1.5" />
          <p className="text-[11px] text-text-muted mt-1.5">
            Завершённость профиля {completion}%
          </p>
        </div>
      </Link>
    </Card>
  );
}

function PremiumCard({ onActivate, premium }: { onActivate: () => void; premium: boolean }) {
  return (
    <Card hover={false} className="overflow-hidden">
      <div className="p-4 bg-gradient-to-br from-amber-50 via-bg-card to-bg-card dark:from-amber-500/10">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-sm">
            <Sparkles size={15} />
          </div>
          <h4 className="text-sm font-semibold text-text-primary">
            Эксклюзивные инструменты
          </h4>
        </div>
        <p className="text-[11px] text-text-muted leading-relaxed mb-3">
          Расширенная аналитика, просмотр посетителей профиля и приоритет в поиске.
        </p>
        <Button
          variant="premium"
          size="sm"
          className="w-full !bg-gradient-to-r !from-amber-500 !to-orange-500"
          onClick={onActivate}
          disabled={premium}
        >
          {premium ? "✓ Premium активен" : "Попробовать за 0 $"}
        </Button>
      </div>
    </Card>
  );
}

/* ================= Composer ================= */

function ComposerCard({
  user,
  onOpen,
}: {
  user: any;
  onOpen: (mode: ComposerMode) => void;
}) {
  const actions = [
    { mode: "video" as ComposerMode, label: "Видео", icon: Play, color: "text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20" },
    { mode: "photo" as ComposerMode, label: "Фото", icon: ImageIcon, color: "text-brand bg-brand/10 hover:bg-brand/20" },
    { mode: "article" as ComposerMode, label: "Статья", icon: PenSquare, color: "text-amber-600 bg-amber-500/10 hover:bg-amber-500/20" },
  ];
  return (
    <Card hover={false}>
      <div className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <Link href={user ? `/profile/${user.id}` : "/login"} className="shrink-0">
            <Avatar
              src={user?.avatarUrl || undefined}
              fallback={user?.firstName?.[0] || "U"}
              size="md"
            />
          </Link>
          <button
            onClick={() => onOpen("post")}
            className="flex-1 text-left px-4 py-2.5 rounded-full border border-border text-sm text-text-muted hover:border-brand hover:text-brand hover:bg-brand/5 transition-all"
          >
            Новая публикация…
          </button>
        </div>
        <div className="flex gap-2">
          {actions.map((a) => (
            <button
              key={a.mode}
              onClick={() => onOpen(a.mode)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-colors ${a.color}`}
            >
              <a.icon size={15} /> {a.label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ================= Channels & Suggestions ================= */

function ChannelsRow({
  channels,
  follows,
  onToggle,
}: {
  channels: any[];
  follows: Set<string>;
  onToggle: (slug: string) => void;
}) {
  if (!channels.length) return null;
  return (
    <Card hover={false}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-sm font-semibold text-text-primary">Каналы</h4>
          <span className="text-[11px] text-text-muted">Нажмите, чтобы отслеживать</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {channels.map((c) => {
            const active = follows.has(`channel:${c.slug}`);
            return (
              <button
                key={c.slug}
                onClick={() => onToggle(c.slug)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-brand text-white border-brand shadow-sm"
                    : "bg-bg-card-hover text-text-secondary border-border hover:border-brand/50 hover:text-brand"
                }`}
              >
                <span>{TOPIC_EMOJI[c.name] || "📌"}</span>
                {c.name}
                {active && <Check size={12} />}
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function RecommendedRow({
  suggestions,
  follows,
  onToggle,
}: {
  suggestions: any[];
  follows: Set<string>;
  onToggle: (id: string) => void;
}) {
  if (!suggestions.length) return null;
  return (
    <Card hover={false}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-text-primary">Рекомендуем для вас</h4>
          <Link href="/network" className="text-[11px] font-medium text-brand hover:underline">
            Все →
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
          {suggestions.slice(0, 5).map((s) => {
            const active = follows.has(`user:${s.id}`);
            return (
              <div
                key={s.id}
                className="w-52 shrink-0 border border-border rounded-xl p-3 bg-bg-card hover:shadow-card transition-shadow"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-premium flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {s.firstName?.[0] || "U"}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/profile/${s.id}`}
                      className="text-sm font-semibold text-text-primary hover:text-brand line-clamp-1"
                    >
                      {s.firstName} {s.lastName}
                    </Link>
                    <p className="text-[11px] text-text-muted line-clamp-2 mt-0.5">
                      {s.headline || "Участник ProLink"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onToggle(s.id)}
                  className={`mt-2.5 w-full flex items-center justify-center gap-1 rounded-full py-1.5 text-xs font-semibold border transition-colors ${
                    active
                      ? "border-brand bg-brand/5 text-brand"
                      : "border-brand text-brand hover:bg-brand/5"
                  }`}
                >
                  {active ? <><Check size={12} /> Отслеживается</> : <><Plus size={12} /> Отслеживать</>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/* ================= Right Column ================= */

function NewsCard({
  news,
  savedCount,
  onOpen,
  onCreate,
}: {
  news: NewsItem[];
  savedCount: number;
  onOpen: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <Card hover={false}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-brand/10 text-brand flex items-center justify-center text-[10px] font-bold">i</span>
            LinkedIn News
          </h4>
          <button
            onClick={onCreate}
            title="Добавить новость"
            className="p-1 rounded-full text-brand hover:bg-brand/10 transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>
        <p className="text-[11px] text-text-muted mb-3">Популярные новости</p>

        <div className="space-y-1">
          {news.length === 0 && (
            <p className="text-xs text-text-muted py-2">Новостей пока нет.</p>
          )}
          {news.map((n, i) => (
            <button
              key={n.id}
              onClick={() => onOpen(n.id)}
              className="w-full text-left flex gap-2 p-2 -mx-2 rounded-lg hover:bg-bg-card-hover transition-colors group"
            >
              <span className="text-[10px] font-bold text-text-muted/60 w-4 pt-0.5 shrink-0">
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-text-primary leading-snug line-clamp-2 group-hover:text-brand transition-colors">
                  {n.headline}
                </span>
                <span className="block text-[11px] text-text-muted mt-0.5">
                  {timeAgoLabel(n.createdAt, n.timeAgo || "")} ·{" "}
                  {(n.readers || 0).toLocaleString("ru-RU")} читателей
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
          <button
            onClick={onCreate}
            className="text-xs font-medium text-brand hover:underline flex items-center gap-1"
          >
            <Plus size={13} /> Добавить
          </button>
          <Link
            href="/news"
            className="text-xs font-medium text-brand hover:underline flex items-center gap-1"
          >
            {savedCount > 0 ? `Отслеживается ${savedCount} · ` : ""}
            Все новости <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </Card>
  );
}

function PuzzlesCard({
  puzzles,
  onOpen,
}: {
  puzzles: Puzzle[];
  onOpen: (p: Puzzle) => void;
}) {
  const solved = puzzles.filter((p) => p.completed).length;
  return (
    <Card hover={false}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-text-primary">Сегодняшние головоломки</h4>
          {solved > 0 && (
            <span className="text-[10px] font-bold text-green-600 bg-green-500/10 px-2 py-0.5 rounded-full">
              {solved}/{puzzles.length}
            </span>
          )}
        </div>
        <div className="space-y-1.5">
          {puzzles.map((p) => (
            <button
              key={p.slug}
              onClick={() => onOpen(p)}
              className="w-full flex items-center gap-2.5 p-2 -mx-2 rounded-xl hover:bg-bg-card-hover transition-colors text-left group"
            >
              <span className="w-9 h-9 rounded-xl bg-bg-card-hover border border-border flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
                {p.icon || "🧩"}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-semibold text-text-primary truncate">
                  {p.title}
                </span>
                <span className="block text-[11px] text-text-muted truncate">
                  {p.subtitle}
                </span>
              </span>
              {p.completed ? (
                <span className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center shrink-0">
                  <Check size={12} />
                </span>
              ) : (
                <ChevronRight size={15} className="text-text-muted group-hover:text-brand shrink-0" />
              )}
            </button>
          ))}
          {puzzles.length === 0 && (
            <p className="text-xs text-text-muted">Загрузка головоломок…</p>
          )}
        </div>
        <div className="flex justify-end mt-2 pt-2 border-t border-border">
          <Link
            href="/puzzles"
            className="text-xs font-medium text-brand hover:underline flex items-center gap-1"
          >
            Все головоломки <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </Card>
  );
}

function AdCard() {
  return (
    <Card hover={false} className="overflow-hidden">
      <div className="relative p-4 bg-gradient-to-br from-[#0a66c2] via-[#1b74d0] to-[#7c5cff] text-white overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 -left-6 w-28 h-28 rounded-full bg-white/10" />
        <div className="relative flex gap-3 items-center">
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold mb-1">
              ProLink Jobs
            </p>
            <h4 className="text-sm font-bold leading-snug mb-2">
              See who&apos;s hiring on ProLink
            </h4>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold bg-white text-brand rounded-full px-3 py-1.5 hover:bg-blue-50 transition-colors"
            >
              Смотреть вакансии <ArrowRight size={12} />
            </Link>
          </div>
          <div className="w-16 h-20 rounded-lg bg-white/15 border border-white/25 flex flex-col items-center justify-center gap-1 shrink-0">
            <Briefcase size={20} />
            <span className="text-[9px] font-semibold">Hiring</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

function FooterLinks() {
  const links: { label: string; href?: string; soon?: boolean }[] = [
    { label: "О ProLink", href: "/feed" },
    { label: "Новости", href: "/news" },
    { label: "Статьи", href: "/articles" },
    { label: "Головоломки", href: "/puzzles" },
    { label: "Вакансии", href: "/jobs" },
    { label: "Моя сеть", href: "/network" },
  ];
  return (
    <div className="px-2 text-[11px] text-text-muted space-y-2">
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center">
        {links.map((l) =>
          l.href ? (
            <Link key={l.label} href={l.href} className="hover:text-brand hover:underline transition-colors">
              {l.label}
            </Link>
          ) : (
            <span key={l.label}>{l.label}</span>
          )
        )}
      </div>
      <p className="text-center pt-1">ProLink © ProLink Corporation, 2026</p>
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="bg-bg-card border border-border rounded-card p-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-bg-card-hover" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded bg-bg-card-hover" />
          <div className="h-2.5 w-48 rounded bg-bg-card-hover" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-bg-card-hover" />
        <div className="h-3 w-4/5 rounded bg-bg-card-hover" />
        <div className="h-3 w-2/3 rounded bg-bg-card-hover" />
      </div>
      <div className="mt-4 h-32 rounded-xl bg-bg-card-hover" />
    </div>
  );
}
