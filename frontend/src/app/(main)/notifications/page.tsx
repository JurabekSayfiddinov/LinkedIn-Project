"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell, CheckCheck, ChevronRight, GraduationCap, MoreHorizontal,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Card } from "@/components/ui";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";

interface Notification {
  id: string;
  userId: string;
  type: string;
  seed?: boolean;
  actorId?: string;
  actorName?: string;
  message?: string;
  postId?: string;
  newsId?: string;
  text?: string;
  headline?: string;
  image?: string;
  fallback?: string;
  icon?: string;
  iconBg?: string;
  actionLabel?: string;
  href?: string;
  boxed?: boolean;
  read: boolean;
  createdAt: string;
}

type TabKey = "all" | "jobs" | "posts" | "mentions";

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "jobs", label: "Вакансии" },
  { key: "posts", label: "Мои публикации" },
  { key: "mentions", label: "Упоминания" },
];

const PREFS = [
  { key: "connections", label: "Приглашения и контакты" },
  { key: "posts", label: "Публикации и комментарии" },
  { key: "news", label: "Новости и вакансии" },
  { key: "games", label: "Напоминания об играх" },
];

const DEFAULT_PREFS: Record<string, boolean> = {
  connections: true,
  posts: true,
  news: true,
  games: true,
};

function shortTime(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  if (Number.isNaN(diff)) return "";
  const m = Math.floor(diff / 60000);
  if (m < 1) return "сейчас";
  if (m < 60) return `${m} мин.`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ч.`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} дн.`;
  if (d < 30) return `${Math.floor(d / 7)} нед.`;
  return new Date(dateStr).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
  });
}

function displayText(n: Notification) {
  if (n.text) return n.text;
  const actor = n.actorName || "Пользователь";
  return `**${actor}** ${n.message || "взаимодействовал(а) с вашим контентом"}`;
}

function hrefFor(n: Notification) {
  if (n.href) return n.href;
  if (n.actorId) return `/profile/${n.actorId}`;
  return "";
}

function renderRichText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function visualFor(n: Notification) {
  if (n.image) {
    return {
      image: n.image,
      emoji: "",
      bg: "",
      fallback: n.fallback || "in",
    };
  }
  if (n.icon) {
    return {
      image: "",
      emoji: n.icon,
      bg: n.iconBg || "linear-gradient(135deg, #0a66c2, #7c5cff)",
      fallback: "",
    };
  }
  switch (n.type) {
    case "connection":
      return { image: "", emoji: "👤", bg: "linear-gradient(135deg, #3b82f6, #1d4ed8)", fallback: "" };
    case "like":
    case "reaction":
      return { image: "", emoji: "👍", bg: "linear-gradient(135deg, #2563eb, #0ea5e9)", fallback: "" };
    case "comment":
      return { image: "", emoji: "💬", bg: "linear-gradient(135deg, #10b981, #059669)", fallback: "" };
    case "mention":
      return { image: "", emoji: "@", bg: "linear-gradient(135deg, #8b5cf6, #6d28d9)", fallback: "" };
    case "article":
      return { image: "", emoji: "📝", bg: "linear-gradient(135deg, #f59e0b, #d97706)", fallback: "" };
    case "job":
      return { image: "", emoji: "💼", bg: "linear-gradient(135deg, #fb923c, #f97316)", fallback: "" };
    default:
      return { image: "", emoji: "🔔", bg: "linear-gradient(135deg, #64748b, #475569)", fallback: "" };
  }
}

function NotificationVisual({ n }: { n: Notification }) {
  const v = visualFor(n);
  const [failed, setFailed] = useState(false);

  if (v.image && !failed) {
    return (
      <img
        src={v.image}
        alt=""
        onError={() => setFailed(true)}
        className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
      />
    );
  }

  if (v.image && failed) {
    return (
      <div
        className="w-12 h-12 rounded-lg shrink-0 flex items-center justify-center text-white font-bold text-lg border border-border"
        style={{ background: "linear-gradient(135deg, #0a66c2, #7c5cff)" }}
      >
        {(v.fallback || "in").slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <div
      className="w-12 h-12 rounded-lg shrink-0 flex items-center justify-center text-2xl shadow-sm"
      style={{ background: v.bg }}
    >
      {v.emoji}
    </div>
  );
}

export default function NotificationsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>("all");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, boolean>>(DEFAULT_PREFS);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/api/notifications");
      setItems(res.data || []);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("prolink_notif_prefs");
      if (raw) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const close = () => setMenuId(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const updatePref = (key: string) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("prolink_notif_prefs", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const markRead = async (n: Notification) => {
    if (n.read) return;
    setItems((prev) =>
      prev.map((x) => (x.id === n.id ? { ...x, read: true } : x))
    );
    try {
      await api.put(`/api/notifications/${n.id}/read`, { read: true });
    } catch {
      // keep UI optimistic
    }
  };

  const toggleRead = async (n: Notification) => {
    const next = !n.read;
    setMenuId(null);
    setItems((prev) =>
      prev.map((x) => (x.id === n.id ? { ...x, read: next } : x))
    );
    try {
      await api.put(`/api/notifications/${n.id}/read`, { read: next });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const remove = async (n: Notification) => {
    setMenuId(null);
    const prevItems = items;
    setItems((prev) => prev.filter((x) => x.id !== n.id));
    try {
      await api.delete(`/api/notifications/${n.id}`);
      toast.success("Уведомление удалено");
    } catch (e) {
      setItems(prevItems);
      toast.error(getErrorMessage(e));
    }
  };

  const markAll = async () => {
    setMarking(true);
    try {
      await api.put("/api/notifications/read-all");
      setItems((prev) => prev.map((x) => ({ ...x, read: true })));
      toast.success("Все уведомления прочитаны");
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setMarking(false);
    }
  };

  const openNotification = (n: Notification) => {
    setMenuId(null);
    markRead(n);
    const href = hrefFor(n);
    if (href) router.push(href);
  };

  const unread = items.filter((n) => !n.read).length;

  const visible = useMemo(() => {
    return items.filter((n) => {
      if (tab === "jobs") return n.type === "job";
      if (tab === "posts") {
        return ["like", "reaction", "comment", "repost", "article", "post"].includes(
          n.type
        );
      }
      if (tab === "mentions") return n.type === "mention";
      return true;
    });
  }, [items, tab]);

  return (
    <div className="max-w-[1120px] mx-auto px-3 sm:px-4 py-4">
      <div className="grid lg:grid-cols-[240px_minmax(0,1fr)_240px] gap-4 lg:gap-5 items-start">
        {/* Left profile / manage card */}
        <aside className="hidden lg:block sticky top-20">
          <Card hover={false} className="overflow-hidden">
            <div className="h-14 relative overflow-hidden bg-gradient-to-r from-slate-300 via-blue-200 to-slate-200 dark:from-slate-700 dark:via-blue-900 dark:to-slate-800">
              <div className="absolute -right-3 -top-7 w-20 h-20 rounded-full bg-white/35" />
              <div className="absolute right-12 -bottom-9 w-16 h-16 rounded-full bg-white/25" />
              <div className="absolute left-6 -bottom-6 w-10 h-10 rounded-full bg-white/20" />
            </div>
            <div className="px-4 pb-4">
              <div className="-mt-8 mb-2 relative z-10 w-fit">
                <div className="w-16 h-16 rounded-full ring-4 ring-bg-card overflow-hidden bg-bg-card">
                  <Avatar
                    src={user?.avatarUrl}
                    fallback={`${user?.firstName || "U"} ${user?.lastName || ""}`}
                    size="xl"
                  />
                </div>
              </div>
              <p className="text-sm font-bold text-text-primary leading-snug">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[11px] text-text-secondary leading-snug mt-0.5">
                {user?.headline}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px] text-text-secondary">
                <GraduationCap size={15} className="text-text-muted shrink-0" />
                <span className="truncate">{user?.school || "RTSU"}</span>
              </div>
            </div>
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-full flex items-center justify-between gap-2 px-4 py-3 border-t border-border text-left text-[12px] font-semibold text-text-primary hover:bg-bg-card-hover transition-colors"
            >
              <span className="flex items-center gap-2">
                <Bell size={14} className="text-text-muted" />
                Управлять уведомлениями
              </span>
              <ChevronRight size={14} className="text-text-muted" />
            </button>
          </Card>
        </aside>

        {/* Notifications list */}
        <main className="min-w-0">
          <Card hover={false} className="overflow-visible">
            <div className="flex items-center gap-2 px-3 sm:px-4 pt-3 pb-2.5 border-b border-border overflow-x-auto scrollbar-hide">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors border ${
                    tab === t.key
                      ? "bg-[#057642] text-white border-[#057642]"
                      : "bg-bg-card text-text-secondary border-border hover:border-text-muted"
                  }`}
                >
                  {t.label}
                </button>
              ))}
              {unread > 0 && (
                <button
                  onClick={markAll}
                  disabled={marking}
                  className="ml-auto shrink-0 hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-text-muted hover:text-brand disabled:opacity-50 transition-colors"
                >
                  <CheckCheck size={13} /> Прочитать все
                </button>
              )}
            </div>

            {loading ? (
              <div>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 px-4 py-4 border-b border-border last:border-b-0"
                  >
                    <div className="w-12 h-12 rounded-lg bg-bg-card-hover animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-3 rounded bg-bg-card-hover animate-pulse w-full" />
                      <div className="h-3 rounded bg-bg-card-hover animate-pulse w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : visible.length === 0 ? (
              <div className="py-20 text-center px-4">
                <Bell size={40} className="mx-auto text-text-muted/40 mb-3" />
                <h3 className="text-base font-semibold text-text-primary">
                  {tab === "mentions"
                    ? "Упоминаний пока нет"
                    : tab === "jobs"
                    ? "Нет уведомлений о вакансиях"
                    : tab === "posts"
                    ? "Нет уведомлений о публикациях"
                    : "Пока нет уведомлений"}
                </h3>
                <p className="text-sm text-text-muted mt-1">
                  Здесь появятся лайки, комментарии и другие события.
                </p>
              </div>
            ) : (
              <div>
                {visible.map((n) => {
                  const isUnread = !n.read;
                  const menuOpen = menuId === n.id;
                  const href = hrefFor(n);

                  const rowContent = (
                    <>
                      <NotificationVisual n={n} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] leading-[1.45] text-text-primary break-words">
                          {renderRichText(displayText(n))}
                        </p>
                        {n.headline && (
                          <p className="text-[12px] text-text-muted mt-0.5 leading-snug">
                            {n.headline}
                          </p>
                        )}
                        {n.actionLabel && href && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              markRead(n);
                              router.push(href);
                            }}
                            className="mt-2 inline-flex items-center rounded-full border border-brand text-brand font-semibold text-[12px] px-4 py-1.5 hover:bg-brand/5 transition-colors"
                          >
                            {n.actionLabel}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-0.5 shrink-0 ml-1 relative">
                        <span className="text-[11px] text-text-muted whitespace-nowrap">
                          {shortTime(n.createdAt)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuId(menuOpen ? null : n.id);
                          }}
                          className="p-1 -mr-1 rounded-full text-text-muted hover:bg-bg-card-hover hover:text-text-primary transition-colors"
                          aria-label="Действия с уведомлением"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                        {menuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-8 z-30 w-52 rounded-xl border border-border bg-bg-card shadow-card py-1.5"
                          >
                            <button
                              onClick={() => toggleRead(n)}
                              className="w-full text-left px-3 py-2 text-xs text-text-primary hover:bg-bg-card-hover transition-colors"
                            >
                              {n.read
                                ? "Отметить как непрочитанное"
                                : "Отметить как прочитанное"}
                            </button>
                            <button
                              onClick={() => remove(n)}
                              className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-500/5 transition-colors"
                            >
                              Удалить уведомление
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  );

                  if (n.boxed) {
                    return (
                      <div key={n.id} className="p-2.5 border-b border-border last:border-b-0">
                        <div
                          onClick={() => openNotification(n)}
                          className={`flex items-start gap-3 rounded-lg border border-border px-3 py-3 cursor-pointer hover:bg-bg-card-hover/50 transition-colors ${
                            isUnread ? "bg-brand/[0.055]" : "bg-bg-card"
                          }`}
                        >
                          {rowContent}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={n.id}
                      onClick={() => openNotification(n)}
                      className={`relative flex items-start gap-3 px-4 py-3.5 border-b border-border last:border-b-0 cursor-pointer transition-colors hover:bg-bg-card-hover/50 ${
                        isUnread ? "bg-brand/[0.055]" : ""
                      }`}
                    >
                      {isUnread && (
                        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand" />
                      )}
                      {rowContent}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </main>

        {/* Right ad column */}
        <aside className="hidden xl:block sticky top-20">
          <Card hover={false} className="overflow-hidden">
            <div className="p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-5 h-5 rounded bg-brand text-white text-[11px] font-black flex items-center justify-center leading-none">
                  in
                </span>
                <span className="text-brand font-bold text-sm tracking-tight">
                  LinkedIn
                </span>
              </div>
              <div className="flex gap-3">
                <p className="flex-1 text-brand font-bold text-[17px] leading-[1.15]">
                  See who&apos;s hiring on LinkedIn
                </p>
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80&fit=crop"
                  alt=""
                  className="w-24 h-28 object-cover rounded-lg shrink-0"
                />
              </div>
            </div>
          </Card>
          <div className="mt-4 px-2">
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 text-[11px] text-text-muted">
              {[
                "Общие сведения",
                "Специальные возможности",
                "Справка",
                "Конфиденциальность и условия",
                "Реклама",
                "Рекламные предпочтения",
                "Бизнес-услуги",
                "Загрузить приложение LinkedIn",
                "Ещё",
              ].map((label) => (
                <button
                  key={label}
                  type="button"
                  className="hover:text-brand hover:underline transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-center text-[11px] text-text-muted mt-2 flex items-center justify-center gap-1">
              <span className="inline-flex items-center gap-0.5 text-brand font-bold">
                <span className="bg-brand text-white rounded-[2px] px-1 text-[9px] leading-tight font-black">
                  in
                </span>
                LinkedIn
              </span>
              <span>© {new Date().getFullYear()}</span>
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Управлять уведомлениями"
        size="sm"
      >
        <div className="space-y-3">
          <p className="text-xs text-text-secondary leading-relaxed">
            Выберите, о чём вы хотите получать уведомления.
          </p>
          {PREFS.map((pref) => (
            <label
              key={pref.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 cursor-pointer hover:bg-bg-card-hover/50 transition-colors"
            >
              <span className="text-sm text-text-primary">{pref.label}</span>
              <input
                type="checkbox"
                checked={!!prefs[pref.key]}
                onChange={() => updatePref(pref.key)}
                className="w-4 h-4 accent-[#0a66c2] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
