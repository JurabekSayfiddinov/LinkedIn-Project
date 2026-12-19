"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Check,
  X,
  UserMinus,
  Send,
  MessageSquare,
  Search,
  Clock,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import Avatar from "@/components/ui/Avatar";
import { api, getErrorMessage } from "@/lib/api";
import type { User } from "@/types/user";
import type { ConnectionWithUser, PublicUser } from "@/types/network";

type Tab = "suggestions" | "requests" | "sent" | "connections";

const TABS: { key: Tab; label: string; icon: typeof Users }[] = [
  { key: "suggestions", label: "Рекомендации", icon: Sparkles },
  { key: "requests", label: "Приглашения", icon: UserPlus },
  { key: "sent", label: "Отправленные", icon: Send },
  { key: "connections", label: "Мои контакты", icon: Users },
];

function fullName(user: PublicUser | User) {
  return `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
}

function UserCard({
  user,
  children,
}: {
  user: PublicUser | User;
  children: React.ReactNode;
}) {
  return (
    <article className="flex items-start gap-4 rounded-2xl border border-border bg-bg-card p-4 shadow-card">
      <Link href={`/profile/${user.id}`} className="shrink-0">
        <Avatar
          src={user.avatarUrl}
          fallback={fullName(user) || "U"}
          size="xl"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          href={`/profile/${user.id}`}
          className="block truncate font-semibold text-text-primary hover:text-brand"
        >
          {fullName(user)}
        </Link>

        <p className="mt-0.5 line-clamp-2 text-sm text-text-secondary">
          {[user.headline, user.location].filter(Boolean).join(" · ") ||
            "Участник ProLink"}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      </div>
    </article>
  );
}

export default function NetworkPage() {
  const [tab, setTab] = useState<Tab>("suggestions");
  const [query, setQuery] = useState("");

  const [suggestions, setSuggestions] = useState<PublicUser[]>([]);
  const [connections, setConnections] = useState<ConnectionWithUser[]>([]);
  const [requests, setRequests] = useState<ConnectionWithUser[]>([]);
  const [sent, setSent] = useState<ConnectionWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [suggestionsRes, connectionsRes, requestsRes, sentRes] =
        await Promise.all([
          api.get<PublicUser[]>("/api/users/suggestions"),
          api.get<ConnectionWithUser[]>("/api/connections"),
          api.get<ConnectionWithUser[]>("/api/connections/requests"),
          api.get<ConnectionWithUser[]>("/api/connections/sent"),
        ]);

      setSuggestions(suggestionsRes.data ?? []);
      setConnections(connectionsRes.data ?? []);
      setRequests(requestsRes.data ?? []);
      setSent(sentRes.data ?? []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refreshAll = async () => {
    try {
      const [suggestionsRes, connectionsRes, requestsRes, sentRes] =
        await Promise.all([
          api.get<PublicUser[]>("/api/users/suggestions"),
          api.get<ConnectionWithUser[]>("/api/connections"),
          api.get<ConnectionWithUser[]>("/api/connections/requests"),
          api.get<ConnectionWithUser[]>("/api/connections/sent"),
        ]);
      setSuggestions(suggestionsRes.data ?? []);
      setConnections(connectionsRes.data ?? []);
      setRequests(requestsRes.data ?? []);
      setSent(sentRes.data ?? []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const runAction = async (
    id: string,
    action: () => Promise<unknown>,
    successText: string
  ) => {
    try {
      setBusyId(id);
      await action();
      toast.success(successText);
      await refreshAll();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const sendRequest = (user: PublicUser) =>
    runAction(
      user.id,
      () => api.post(`/api/connections/${user.id}`),
      "Приглашение отправлено"
    );

  const acceptRequest = (connection: ConnectionWithUser) =>
    runAction(
      connection.id,
      () => api.put(`/api/connections/${connection.id}/accept`),
      "Теперь вы в контактах"
    );

  const declineRequest = (connection: ConnectionWithUser) =>
    runAction(
      connection.id,
      () => api.put(`/api/connections/${connection.id}/decline`),
      "Приглашение отклонено"
    );

  const removeConnection = (connection: ConnectionWithUser) =>
    runAction(
      connection.id,
      () => api.delete(`/api/connections/${connection.id}`),
      "Контакт удалён"
    );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const match = (user: PublicUser) =>
      `${user.firstName} ${user.lastName} ${user.headline ?? ""}`
        .toLowerCase()
        .includes(q);

    return {
      suggestions: suggestions.filter(match),
      connections: connections.filter((c) => match(c.user)),
      requests: requests.filter((c) => match(c.user)),
      sent: sent.filter((c) => match(c.user)),
    };
  }, [query, suggestions, connections, requests, sent]);

  const counts: Record<Tab, number> = {
    suggestions: suggestions.length,
    requests: requests.length,
    sent: sent.length,
    connections: connections.length,
  };

  const list =
    tab === "suggestions"
      ? filtered
        ? filtered.suggestions
        : suggestions
      : tab === "connections"
        ? filtered
          ? filtered.connections
          : connections
        : tab === "requests"
          ? filtered
            ? filtered.requests
            : requests
          : filtered
            ? filtered.sent
            : sent;

  const emptyText: Record<Tab, string> = {
    suggestions: "Пока нет новых рекомендаций",
    requests: "Входящих приглашений нет",
    sent: "Вы ещё не отправляли приглашения",
    connections: "У вас пока нет контактов",
  };

  return (
    <div className="mx-auto max-w-[1120px] px-3 py-5 sm:px-4">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Моя сеть</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Найдите коллег и знакомых, отправляйте приглашения и общайтесь.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-border bg-bg-card px-3 py-2 focus-within:border-brand">
          <Search size={16} className="text-text-secondary" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск по имени или должности"
            className="w-56 bg-transparent text-sm text-text-primary outline-none"
          />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
              tab === key
                ? "border-brand bg-brand text-white"
                : "border-border bg-bg-card text-text-secondary hover:border-brand hover:text-brand"
            }`}
          >
            <Icon size={16} />
            {label}
            {counts[key] > 0 && (
              <span
                className={`rounded-full px-1.5 text-xs ${
                  tab === key ? "bg-white/20" : "bg-brand/10 text-brand"
                }`}
              >
                {counts[key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-border bg-bg-card"
            />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-border bg-bg-card px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Users size={26} />
          </div>
          <p className="mt-4 font-semibold text-text-primary">
            {emptyText[tab]}
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            {query
              ? "Попробуйте изменить запрос поиска."
              : "Загляните позже или обновите рекомендации."}
          </p>
        </div>
      ) : tab === "suggestions" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {(list as PublicUser[]).map((user) => (
            <UserCard key={user.id} user={user}>
              <button
                disabled={busyId === user.id}
                onClick={() => sendRequest(user)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
              >
                <UserPlus size={14} />
                Пригласить
              </button>
              <Link
                href={`/profile/${user.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-brand hover:text-brand"
              >
                Профиль
              </Link>
            </UserCard>
          ))}
        </div>
      ) : tab === "requests" ? (
        <div className="space-y-3">
          {(list as ConnectionWithUser[]).map((connection) => (
            <UserCard key={connection.id} user={connection.user}>
              <button
                disabled={busyId === connection.id}
                onClick={() => acceptRequest(connection)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
              >
                <Check size={14} />
                Принять
              </button>
              <button
                disabled={busyId === connection.id}
                onClick={() => declineRequest(connection)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
              >
                <X size={14} />
                Отклонить
              </button>
            </UserCard>
          ))}
        </div>
      ) : tab === "sent" ? (
        <div className="space-y-3">
          {(list as ConnectionWithUser[]).map((connection) => (
            <UserCard key={connection.id} user={connection.user}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-700">
                <Clock size={14} />
                Ожидает ответа
              </span>
              <button
                disabled={busyId === connection.id}
                onClick={() => removeConnection(connection)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
              >
                <X size={14} />
                Отменить
              </button>
            </UserCard>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {(list as ConnectionWithUser[]).map((connection) => (
            <UserCard key={connection.id} user={connection.user}>
              <Link
                href={`/messages?userId=${connection.user.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-hover"
              >
                <MessageSquare size={14} />
                Написать
              </Link>
              <button
                disabled={busyId === connection.id}
                onClick={() => removeConnection(connection)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
              >
                <UserMinus size={14} />
                Удалить
              </button>
            </UserCard>
          ))}
        </div>
      )}
    </div>
  );
}
