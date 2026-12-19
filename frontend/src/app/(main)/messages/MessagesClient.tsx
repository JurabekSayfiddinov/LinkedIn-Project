"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Search, Send } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Card } from "@/components/ui";
import Avatar from "@/components/ui/Avatar";
import toast from "react-hot-toast";

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  headline?: string;
  avatarUrl?: string;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

function storageKey(userId: string) {
  return `prolink_messages_${userId}`;
}

function buildReply(raw: string, contact: Contact) {
  const text = raw.toLowerCase();
  if (/(привет|здравств|хай|добрый день|доброе утро|добрый вечер)/.test(text)) {
    return "Привет! Рад(а) тебя слышать 😊 Как твои дела?";
  }
  if (/(как дела|как ты|как жизнь|как настроение)/.test(text)) {
    return "Всё отлично, спасибо! Работаю над интересными задачами. А у тебя как?";
  }
  if (/(спасибо|благодар)/.test(text)) {
    return "Пожалуйста! Обращайся, если что-то ещё понадобится 🙌";
  }
  if (/(ваканс|работ|резюме|собесед|оффер|зарплат)/.test(text)) {
    return "Отличная тема! Загляни в раздел вакансий и обнови профиль — так тебя заметят быстрее. Если нужен совет, пиши.";
  }
  if (/(проект|портфолио|сотруднич|коллаб|идея|стартап)/.test(text)) {
    return "Звучит интересно! Расскажи подробнее, что за проект — может, сможем посотрудничать.";
  }
  if (/(пока|до встречи|до связи|спокойной ночи)/.test(text)) {
    return "До связи! Хорошего дня 👋";
  }
  if (
    /\?$/.test(text.trim()) ||
    /(что|где|когда|почему|зачем|как|можно ли)/.test(text)
  ) {
    return "Хороший вопрос! Думаю, лучше обсудить детали — когда тебе удобно созвониться или встретиться?";
  }
  const generic = [
    "Согласен! Интересная мысль 👍",
    "Спасибо, что написал! Давай обсудим подробнее.",
    "Отличная идея! Я как раз думал(а) об этом.",
    "Звучит здорово! Расскажи ещё немного.",
    `Принято! ${contact.firstName ? "Спасибо, " + contact.firstName + "." : ""} Что планируешь дальше?`,
  ];
  return generic[Math.floor(Math.random() * generic.length)];
}

export default function MessagesClient({ initialUserId }: { initialUserId: string | null }) {
  const user = useAuthStore((s) => s.user);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(initialUserId);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [text, setText] = useState("");
  const [typingId, setTypingId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const replyTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const load = useCallback(async () => {
    try {
      const res = await api.get("/api/users/search", { params: { q: "" } });
      setContacts((res.data || []).filter((u: Contact) => u.id !== user?.id));
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const raw = localStorage.getItem(storageKey(user.id));
      if (raw) setMessages(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [user?.id]);

  useEffect(() => {
    if (initialUserId) setActiveId(initialUserId);
  }, [initialUserId]);

  const active = contacts.find((c) => c.id === activeId) || null;
  const thread = activeId ? messages[activeId] || [] : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.length, activeId, typingId]);

  useEffect(() => {
    return () => {
      Object.values(replyTimers.current).forEach(clearTimeout);
      replyTimers.current = {};
    };
  }, []);

  const send = () => {
    if (!activeId || !user?.id || !text.trim()) return;
    const userId = user.id;
    const contactId = activeId;
    const trimmed = text.trim();
    const contact = active || { id: contactId, firstName: "", lastName: "", headline: "" };
    const msg: Message = {
      id: `${Date.now()}`,
      senderId: userId,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => {
      const next = { ...prev, [contactId]: [...(prev[contactId] || []), msg] };
      try {
        localStorage.setItem(storageKey(userId), JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setText("");

    if (replyTimers.current[contactId]) {
      clearTimeout(replyTimers.current[contactId]);
    }
    setTypingId(contactId);
    const delay = 1100 + Math.random() * 900;
    replyTimers.current[contactId] = setTimeout(() => {
      const reply: Message = {
        id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderId: contactId,
        text: buildReply(trimmed, contact),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => {
        const next = {
          ...prev,
          [contactId]: [...(prev[contactId] || []), reply],
        };
        try {
          localStorage.setItem(storageKey(userId), JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setTypingId((current) => (current === contactId ? null : current));
      delete replyTimers.current[contactId];
    }, delay);
  };

  const filtered = useMemo(() => {
    const term = query.toLowerCase().trim();
    if (!term) return contacts;
    return contacts.filter((c) =>
      `${c.firstName} ${c.lastName} ${c.headline || ""}`.toLowerCase().includes(term)
    );
  }, [contacts, query]);

  return (
    <div className="max-w-[1180px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2 mb-4">
        <MessageCircle size={22} className="text-brand" /> Сообщения
      </h1>

      <Card hover={false} className="overflow-hidden">
        <div className="grid md:grid-cols-12 h-[calc(100vh-230px)] min-h-[480px]">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-border flex flex-col">
            <div className="p-3 border-b border-border">
              <div className="flex items-center gap-2 border border-border rounded-full px-3 py-2 bg-bg-card-hover/50">
                <Search size={14} className="text-text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Поиск контактов…"
                  className="flex-1 bg-transparent text-xs outline-none text-text-primary"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-3 space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-14 rounded-xl bg-bg-card-hover animate-pulse" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <p className="text-xs text-text-muted text-center py-10 px-4">
                  Контакты не найдены
                </p>
              ) : (
                filtered.map((c) => {
                  const last = (messages[c.id] || []).slice(-1)[0];
                  const isActive = activeId === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setActiveId(c.id)}
                      className={`w-full flex items-center gap-3 p-3 text-left transition-colors ${
                        isActive ? "bg-brand/10 border-l-2 border-brand" : "hover:bg-bg-card-hover"
                      }`}
                    >
                      <Avatar src={c.avatarUrl} fallback={`${c.firstName} ${c.lastName}`} size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-text-primary truncate">
                          {c.firstName} {c.lastName}
                        </div>
                        <div className="text-[11px] text-text-muted truncate">
                          {typingId === c.id ? (
                            <span className="text-brand font-medium">печатает…</span>
                          ) : last ? (
                            last.text
                          ) : (
                            c.headline || "Нет сообщений"
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col min-h-0">
            {active ? (
              <>
                <div className="flex items-center gap-3 p-3 border-b border-border">
                  <Avatar src={active.avatarUrl} fallback={`${active.firstName} ${active.lastName}`} size="md" />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/profile/${active.id}`}
                      className="text-sm font-semibold text-text-primary hover:text-brand"
                    >
                      {active.firstName} {active.lastName}
                    </Link>
                    <p className="text-[11px] text-text-muted truncate">{active.headline}</p>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg-page/40">
                  {thread.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4">
                      <MessageCircle size={34} className="text-text-muted/40 mb-2" />
                      <p className="text-sm text-text-muted">
                        Начните диалог с {active.firstName}. Сообщения сохраняются в вашем браузере.
                      </p>
                    </div>
                  ) : (
                    thread.map((m) => {
                      const mine = m.senderId === user?.id;
                      return (
                        <div
                          key={m.id}
                          className={`flex ${mine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                              mine
                                ? "bg-brand text-white rounded-br-sm"
                                : "bg-bg-card border border-border text-text-primary rounded-bl-sm"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{m.text}</p>
                            <p className={`text-[10px] mt-1 ${mine ? "text-white/70" : "text-text-muted"}`}>
                              {new Date(m.createdAt).toLocaleTimeString("ru-RU", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {typingId === activeId && (
                    <div className="flex justify-start">
                      <div className="bg-bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
                <div className="p-3 border-t border-border flex items-center gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    placeholder="Написать сообщение…"
                    className="flex-1 bg-bg-card-hover/50 border border-border rounded-full px-4 py-2.5 text-sm text-text-primary outline-none focus:border-brand transition-colors"
                  />
                  <button
                    onClick={send}
                    disabled={!text.trim()}
                    className="w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center hover:bg-brand-dark transition-colors disabled:opacity-40"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
                <MessageCircle size={40} className="text-text-muted/40 mb-3" />
                <h3 className="text-base font-semibold text-text-primary">Выберите диалог</h3>
                <p className="text-sm text-text-muted mt-1">
                  Выберите контакт слева, чтобы начать общение.
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
