"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Clock, FileText, Heart, Plus, Search,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Button, Card } from "@/components/ui";
import Avatar from "@/components/ui/Avatar";
import CreatePostModal from "@/components/CreatePostModal";
import { stripHtml, timeAgoLabel } from "@/components/NewsModals";
import toast from "react-hot-toast";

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
  createdAt: string;
  comments?: any[];
}

export default function ArticlesPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/articles");
      setArticles(res.data || []);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = articles.filter((a) => {
    if (onlyMine && a.authorId !== user?.id) return false;
    const term = query.toLowerCase().trim();
    if (!term) return true;
    return `${a.title} ${a.body} ${a.authorName}`.toLowerCase().includes(term);
  });

  return (
    <div className="max-w-[1180px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <FileText size={22} className="text-brand" /> Статьи
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Делитесь знаниями и опытом в полноценных публикациях.
          </p>
        </div>
        <Button onClick={() => setComposerOpen(true)}>
          <Plus size={15} /> Написать статью
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex items-center gap-2 border border-border rounded-full px-3 py-2 bg-bg-card focus-within:border-brand transition-colors">
          <Search size={14} className="text-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по статьям…"
            className="bg-transparent text-sm outline-none w-52 text-text-primary"
          />
        </div>
        <button
          onClick={() => setOnlyMine((v) => !v)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
            onlyMine
              ? "bg-brand text-white border-brand"
              : "bg-bg-card text-text-secondary border-border hover:border-brand/50"
          }`}
        >
          Мои статьи ({articles.filter((a) => a.authorId === user?.id).length})
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-card bg-bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card hover={false}>
          <div className="py-16 text-center">
            <FileText size={40} className="mx-auto text-text-muted/40 mb-3" />
            <h3 className="text-base font-semibold text-text-primary">Статей пока нет</h3>
            <p className="text-sm text-text-muted mt-1 mb-4">
              Станьте первым автором — напишите статью и поделитесь ею с сообществом.
            </p>
            <Button onClick={() => setComposerOpen(true)}>
              <Plus size={15} /> Написать статью
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((a) => (
            <Card key={a.id} hover={false} className="overflow-hidden flex flex-col">
              <Link href={`/articles/${a.id}`} className="block h-40 overflow-hidden bg-bg-card-hover">
                {a.coverImage ? (
                  <img
                    src={a.coverImage}
                    alt={a.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-brand/20 to-premium/20 flex items-center justify-center">
                    <FileText size={38} className="text-brand/50" />
                  </div>
                )}
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <Link
                  href={`/articles/${a.id}`}
                  className="text-base font-bold text-text-primary leading-snug line-clamp-2 hover:text-brand transition-colors"
                >
                  {a.title}
                </Link>
                <p className="text-xs text-text-secondary leading-relaxed line-clamp-3 mt-2 flex-1">
                  {stripHtml(a.body)}
                </p>
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
                  <Avatar src={a.authorAvatar} fallback={a.authorName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-text-primary truncate">{a.authorName}</p>
                    <p className="text-[10px] text-text-muted flex items-center gap-1">
                      <Clock size={10} /> {a.readingTime || 1} мин · {timeAgoLabel(a.createdAt)}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] text-text-muted">
                    <Heart size={12} /> {a.likes || 0}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CreatePostModal
        open={composerOpen}
        initialMode="article"
        onClose={() => setComposerOpen(false)}
        onArticleCreated={(article) => {
          setComposerOpen(false);
          if (article?.id) router.push(`/articles/${article.id}`);
          else load();
        }}
      />
    </div>
  );
}
