"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, FileText, MessageCircle, Search as SearchIcon, UserPlus, Users,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Button, Card } from "@/components/ui";
import Avatar from "@/components/ui/Avatar";
import PostCard from "@/components/PostCard";
import toast from "react-hot-toast";

export default function SearchClient({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<"people" | "posts">("people");
  const [people, setPeople] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const runSearch = useCallback(async (term: string) => {
    setLoading(true);
    try {
      const [uRes, pRes] = await Promise.all([
        api.get("/api/users/search", { params: { q: term } }),
        api.get("/api/posts", { params: { q: term } }),
      ]);
      setPeople((uRes.data || []).filter((u: any) => u.id !== user?.id));
      setPosts(pRes.data?.posts || []);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    const timer = setTimeout(() => runSearch(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url.toString());
  }, [query]);

  const connect = async (userId: string) => {
    setBusyId(userId);
    try {
      await api.post(`/api/connections/${userId}`);
      toast.success("Запрос на контакт отправлен");
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.replace(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search");
  };

  return (
    <div className="max-w-[1000px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <h1 className="text-2xl font-bold text-text-primary mb-3">Поиск</h1>

      <form onSubmit={submit} className="flex items-center gap-2 border border-border rounded-full px-4 py-2.5 bg-bg-card mb-4 focus-within:border-brand transition-colors">
        <SearchIcon size={17} className="text-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Искать людей, публикации…"
          className="flex-1 bg-transparent text-sm outline-none text-text-primary"
          autoFocus
        />
        <Button type="submit" size="sm">Найти</Button>
      </form>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("people")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
            tab === "people"
              ? "bg-brand text-white border-brand"
              : "bg-bg-card text-text-secondary border-border hover:border-brand/50"
          }`}
        >
          <Users size={15} /> Люди ({people.length})
        </button>
        <button
          onClick={() => setTab("posts")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
            tab === "posts"
              ? "bg-brand text-white border-brand"
              : "bg-bg-card text-text-secondary border-border hover:border-brand/50"
          }`}
        >
          <FileText size={15} /> Публикации ({posts.length})
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-card bg-bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : tab === "people" ? (
        people.length === 0 ? (
          <Card hover={false}>
            <div className="py-16 text-center">
              <Users size={38} className="mx-auto text-text-muted/40 mb-3" />
              <p className="text-sm text-text-muted">
                {query.trim() ? "Пользователи не найдены." : "Начните вводить имя или должность."}
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {people.map((p) => (
              <Card key={p.id} hover={false}>
                <div className="p-4 flex items-start gap-3">
                  <Link href={`/profile/${p.id}`}>
                    <Avatar src={p.avatarUrl} fallback={`${p.firstName} ${p.lastName}`} size="lg" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/profile/${p.id}`}
                      className="text-sm font-semibold text-text-primary hover:text-brand block truncate"
                    >
                      {p.firstName} {p.lastName}
                    </Link>
                    <p className="text-xs text-text-secondary line-clamp-2 mt-0.5">
                      {p.headline || "Участник ProLink"}
                    </p>
                    <p className="text-[11px] text-text-muted mt-1">{p.location}</p>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        loading={busyId === p.id}
                        onClick={() => connect(p.id)}
                      >
                        <UserPlus size={13} /> Установить контакт
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/messages?userId=${p.id}`)}
                      >
                        <MessageCircle size={13} />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : posts.length === 0 ? (
        <Card hover={false}>
          <div className="py-16 text-center">
            <FileText size={38} className="mx-auto text-text-muted/40 mb-3" />
            <p className="text-sm text-text-muted">
              {query.trim() ? "Публикации не найдены." : "Введите запрос, чтобы найти публикации."}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
              user={user}
              onUpdatePost={(id, patch) =>
                setPosts((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))
              }
              onRemovePost={(id) => setPosts((prev) => prev.filter((x) => x.id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
