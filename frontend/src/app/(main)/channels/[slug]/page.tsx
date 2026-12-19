"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Bell, Check, FileText, Heart, MessageCircle, Users,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Button, Card } from "@/components/ui";
import Avatar from "@/components/ui/Avatar";
import { timeAgoLabel } from "@/components/NewsModals";
import toast from "react-hot-toast";

interface Channel {
  slug: string;
  name: string;
  description: string;
  logo?: string;
  followers: number;
  category?: string;
  createdAt: string;
  followed?: boolean;
  posts?: any[];
  news?: any[];
}

export default function ChannelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const user = useAuthStore((s) => s.user);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [tab, setTab] = useState<"posts" | "news">("posts");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [chRes, followsRes] = await Promise.all([
        api.get(`/api/channels/${slug}`),
        api.get("/api/follow/me").catch(() => ({ data: [] })),
      ]);
      setChannel(chRes.data);
      const follows = followsRes.data || [];
      setFollowing(
        follows.some(
          (f: any) => f.followType === "channel" && f.followId === slug
        )
      );
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFollow = async () => {
    setFollowBusy(true);
    try {
      const res = await api.post(`/api/follow/channel/${slug}`);
      const nowFollowed = !!res.data.followed;
      setFollowing(nowFollowed);
      setChannel((prev) =>
        prev
          ? {
              ...prev,
              followers: Math.max(0, (prev.followers || 0) + (nowFollowed ? 1 : -1)),
            }
          : prev
      );
      toast.success(nowFollowed ? `Вы подписались на «${channel?.name}»` : "Подписка отменена");
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setFollowBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-3 sm:px-4 py-5 space-y-4">
        <div className="h-44 rounded-card bg-bg-card border border-border animate-pulse" />
        <div className="h-60 rounded-card bg-bg-card border border-border animate-pulse" />
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="max-w-[900px] mx-auto px-3 sm:px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-text-primary">Канал не найден</h1>
        <p className="text-sm text-text-muted mt-1">{error}</p>
        <Link href="/feed" className="inline-block mt-4 text-sm font-semibold text-brand hover:underline">
          ← Назад к ленте
        </Link>
      </div>
    );
  }

  const posts = channel.posts || [];
  const news = channel.news || [];

  return (
    <div className="max-w-[1000px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <Card hover={false} className="overflow-hidden mb-4">
        <div className="h-28 bg-gradient-to-br from-brand via-[#1b74d0] to-premium relative">
          <div className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/10 blur-xl" />
        </div>
        <div className="p-5 pt-0">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-10">
            <div className="flex items-end gap-3">
              <div className="w-20 h-20 rounded-2xl border-4 border-bg-card overflow-hidden bg-bg-card shadow-card shrink-0">
                {channel.logo ? (
                  <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-brand to-premium flex items-center justify-center text-white font-bold text-2xl">
                    {channel.name.slice(0, 1)}
                  </div>
                )}
              </div>
              <div className="pb-1">
                <h1 className="text-xl font-bold text-text-primary">{channel.name}</h1>
                <p className="text-xs text-text-muted flex items-center gap-1.5 mt-0.5">
                  <Users size={12} /> {(channel.followers || 0).toLocaleString("ru-RU")} подписчиков
                  {channel.category && <span>· {channel.category}</span>}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant={following ? "outline" : "primary"}
              loading={followBusy}
              onClick={toggleFollow}
            >
              {following ? (
                <>
                  <Check size={14} /> Вы подписаны
                </>
              ) : (
                <>
                  <Bell size={14} /> Подписаться
                </>
              )}
            </Button>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed mt-3">
            {channel.description}
          </p>
        </div>
      </Card>

      <div className="flex gap-2 mb-4">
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
        <button
          onClick={() => setTab("news")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
            tab === "news"
              ? "bg-brand text-white border-brand"
              : "bg-bg-card text-text-secondary border-border hover:border-brand/50"
          }`}
        >
          <Bell size={15} /> Новости ({news.length})
        </button>
      </div>

      {tab === "posts" ? (
        posts.length === 0 ? (
          <Card hover={false}>
            <div className="py-14 text-center">
              <FileText size={36} className="mx-auto text-text-muted/40 mb-3" />
              <p className="text-sm text-text-muted">В этом канале пока нет публикаций.</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {posts.map((p) => (
              <Card key={p.id} hover={false}>
                <div className="p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <Avatar src={p.authorAvatar} fallback={p.authorName || "A"} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{p.authorName}</p>
                      <p className="text-[11px] text-text-muted">
                        {p.headline || channel.name} · {timeAgoLabel(p.createdAt)}
                      </p>
                    </div>
                  </div>
                  {p.text && (
                    <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                      {p.text}
                    </p>
                  )}
                  {p.images?.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {p.images.slice(0, 4).map((img: string, i: number) => (
                        <img
                          key={i}
                          src={img}
                          alt=""
                          className="w-full h-44 object-cover rounded-lg border border-border"
                        />
                      ))}
                    </div>
                  )}
                  {p.videoUrl && (
                    <video
                      src={p.videoUrl}
                      controls
                      className="w-full rounded-lg border border-border mt-3 max-h-96 bg-black"
                    />
                  )}
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border text-[11px] text-text-muted">
                    <span className="flex items-center gap-1">
                      <Heart size={12} /> {(p.likes || []).length}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={12} /> {p.commentsCount || 0}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : news.length === 0 ? (
        <Card hover={false}>
          <div className="py-14 text-center">
            <Bell size={36} className="mx-auto text-text-muted/40 mb-3" />
            <p className="text-sm text-text-muted">В этом канале пока нет новостей.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {news.map((n) => (
            <Card key={n.id} hover={false}>
              <div className="p-4 flex gap-4">
                <div className="w-36 h-24 rounded-lg overflow-hidden bg-bg-card-hover shrink-0">
                  {n.coverImage ? (
                    <img src={n.coverImage} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">📰</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-text-primary leading-snug">
                    {n.headline}
                  </h3>
                  {n.summary && (
                    <p className="text-xs text-text-secondary line-clamp-2 mt-1">{n.summary}</p>
                  )}
                  <p className="text-[11px] text-text-muted mt-2">
                    {timeAgoLabel(n.createdAt)} · 👁 {(n.readers || 0).toLocaleString("ru-RU")}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
