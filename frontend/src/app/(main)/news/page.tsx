"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Bookmark, Eye, Plus, Search, Heart, Newspaper,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Button, Card, Chip } from "@/components/ui";
import {
  NewsDetailModal, CreateNewsModal, NewsItem, timeAgoLabel,
} from "@/components/NewsModals";
import toast from "react-hot-toast";

const TOPICS = [
  "Все",
  "Технологии",
  "Бизнес и экономика",
  "Образование",
  "Карьера и работа",
  "Здоровье",
];

export default function NewsPage() {
  const user = useAuthStore((s) => s.user);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState("Все");
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (query.trim()) params.q = query.trim();
      if (topic !== "Все") params.topic = topic;
      if (savedOnly) params.saved = "true";
      const res = await api.get("/api/news", { params });
      setNews(res.data || []);
    } catch {
      toast.error("Не удалось загрузить новости");
    } finally {
      setLoading(false);
    }
  }, [query, topic, savedOnly]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const toggleSave = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/api/news/${id}/save`);
      if (savedOnly && !res.data.saved) {
        setNews((prev) => prev.filter((n) => n.id !== id));
      } else {
        setNews((prev) =>
          prev.map((n) => (n.id === id ? { ...n, userSaved: res.data.saved } : n))
        );
      }
      toast.success(res.data.saved ? "Отслеживается" : "Убрано из отслеживаемых");
    } catch {
      toast.error("Ошибка");
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-brand/10 text-brand flex items-center justify-center text-sm font-bold">
              i
            </span>
            LinkedIn News
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Смотрите новости, читайте статьи, добавляйте фото и видео, отслеживайте важное.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus size={15} /> Добавить новость
        </Button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          <Card hover={false}>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 border border-border rounded-full px-3 py-2 bg-bg-card focus-within:border-brand transition-colors">
                <Search size={15} className="text-text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Поиск по новостям…"
                  className="flex-1 bg-transparent text-sm text-text-primary outline-none"
                />
              </div>
              <div className="flex gap-2 flex-wrap items-center">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      topic === t
                        ? "bg-brand text-white border-brand"
                        : "bg-bg-card-hover text-text-secondary border-border hover:border-brand/50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
                <button
                  onClick={() => setSavedOnly((v) => !v)}
                  className={`ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    savedOnly
                      ? "bg-brand/10 text-brand border-brand"
                      : "text-text-secondary border-border hover:border-brand/50"
                  }`}
                >
                  <Bookmark size={13} fill={savedOnly ? "currentColor" : "none"} />
                  Отслеживаемые
                </button>
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-card bg-bg-card border border-border animate-pulse" />
              ))}
            </div>
          ) : news.length === 0 ? (
            <Card hover={false}>
              <div className="py-16 text-center">
                <Newspaper size={40} className="mx-auto text-text-muted/50 mb-3" />
                <h3 className="text-base font-semibold text-text-primary">Новостей не найдено</h3>
                <p className="text-sm text-text-muted mt-1">
                  Попробуйте изменить фильтр или добавьте свою новость.
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {news.map((n) => (
                <Card key={n.id} hover={false} className="overflow-hidden">
                  <button
                    onClick={() => {
                      setDetailId(n.id);
                      setDetailOpen(true);
                    }}
                    className="w-full text-left flex flex-col sm:flex-row gap-4 p-4 hover:bg-bg-card-hover/60 transition-colors"
                  >
                    <div className="sm:w-52 h-36 sm:h-auto rounded-xl overflow-hidden bg-bg-card-hover shrink-0 flex items-center justify-center">
                      {n.coverImage ? (
                        <img src={n.coverImage} alt="" className="w-full h-full object-cover" />
                      ) : n.videoUrl ? (
                        <span className="text-3xl">🎬</span>
                      ) : (
                        <span className="text-3xl">📰</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        {n.topic && (
                          <Chip className="!py-0.5 !px-2 !text-[10px]">{n.topic}</Chip>
                        )}
                        <span className="text-[11px] text-text-muted">
                          {timeAgoLabel(n.createdAt, n.timeAgo || "")}
                        </span>
                        {n.videoUrl && (
                          <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                            🎬 Видео
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-text-primary leading-snug mb-1.5 hover:text-brand transition-colors">
                        {n.headline}
                      </h3>
                      {n.summary && (
                        <p className="text-sm text-text-secondary line-clamp-2">{n.summary}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2.5 text-[11px] text-text-muted">
                        <span>{n.author || "LinkedIn Newsroom"}</span>
                        <span className="flex items-center gap-1">
                          <Eye size={12} /> {(n.readers || 0).toLocaleString("ru-RU")}
                        </span>
                        {(n.likes || 0) > 0 && (
                          <span className="flex items-center gap-1">
                            <Heart size={12} /> {n.likes}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 self-start">
                      <button
                        onClick={(e) => toggleSave(n.id, e)}
                        title={n.userSaved ? "Отслеживается" : "Отслеживать"}
                        className={`p-2 rounded-full border transition-colors ${
                          n.userSaved
                            ? "bg-brand/10 border-brand/40 text-brand"
                            : "border-border text-text-muted hover:text-brand hover:border-brand/40"
                        }`}
                      >
                        <Bookmark size={16} fill={n.userSaved ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <Card hover={false}>
            <div className="p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-2">
                Пишите и делитесь
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed mb-3">
                Добавляйте новости с фото, видео и полным текстом статьи. Ваши
                материалы появятся в ленте и в разделе новостей.
              </p>
              <Button size="sm" className="w-full" onClick={() => setCreateOpen(true)}>
                <Plus size={14} /> Создать новость
              </Button>
            </div>
          </Card>
          <Card hover={false}>
            <div className="p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Отслеживаемые новости
              </h3>
              <p className="text-xs text-text-muted mb-3">
                Сохранено материалов:{" "}
                <b className="text-text-primary">
                  {news.filter((n) => n.userSaved).length}
                </b>
              </p>
              <button
                onClick={() => setSavedOnly((v) => !v)}
                className="w-full text-xs font-semibold text-brand border border-brand/40 rounded-full py-2 hover:bg-brand/5 transition-colors"
              >
                {savedOnly ? "Показать все новости" : "Показать только отслеживаемые"}
              </button>
            </div>
          </Card>
          <Card hover={false}>
            <div className="p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-2">
                Ещё разделы
              </h3>
              <div className="space-y-2 text-sm">
                <Link href="/articles" className="block text-brand hover:underline">
                  📝 Статьи сообщества
                </Link>
                <Link href="/puzzles" className="block text-brand hover:underline">
                  🧩 Головоломки
                </Link>
              </div>
            </div>
          </Card>
        </aside>
      </div>

      <NewsDetailModal
        newsId={detailId}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onChanged={(updated) => {
          setNews((prev) =>
            prev.map((n) => (n.id === updated.id ? { ...n, ...updated } : n))
          );
        }}
      />
      <CreateNewsModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => load()}
      />
    </div>
  );
}
