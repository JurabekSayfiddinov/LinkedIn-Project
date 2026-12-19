"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, MoreHorizontal, Sun, Moon, ChevronDown, LogOut, User as UserIcon, Palette } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useTheme } from "@/context/theme-context";
import Avatar, { AvatarRing } from "@/components/ui/Avatar";
import { api } from "@/lib/api";
import {
  NavHome, NavNetwork, NavJobs, NavMessages, NavBell,
} from "@/components/svg";

const navItems = [
  { key: "home", name: "Главная", href: "/feed", icon: NavHome },
  { key: "network", name: "Моя сеть", href: "/network", icon: NavNetwork },
  { key: "jobs", name: "Вакансии", href: "/jobs", icon: NavJobs },
  { key: "messages", name: "Сообщения", href: "/messages", icon: NavMessages },
  { key: "notifications", name: "Уведомления", href: "/notifications", icon: NavBell },
];

interface Suggestion {
  id: string;
  firstName: string;
  lastName: string;
  headline?: string;
  avatarUrl?: string;
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { toggleTheme, setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSuggestionsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    api
      .get("/api/notifications")
      .then((res) => {
        const unread = (res.data || []).filter((n: any) => !n.read).length;
        setNotifCount(unread);
      })
      .catch(() => {});
  }, [user, pathname]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/api/users/search?q=${encodeURIComponent(search.trim())}`);
        setSuggestions((res.data || []).slice(0, 5));
        setSuggestionsOpen(true);
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search.trim())}`);
      setSuggestionsOpen(false);
    }
  };

  const isActive = (href: string) =>
    pathname === href || (href !== "/feed" && pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 glass border-b border-border transition-all duration-300 ${
        scrolled ? "shadow-card" : ""
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-3">
        {/* Logo */}
        <Link href="/feed" className="flex items-center gap-2 shrink-0">
          <div className="bg-brand rounded-lg p-1">
            <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="transparent" />
              <path d="M10 10h6v6h-6zM16 10h6v6h-6zM10 16h12v6H10z" fill="white" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight text-text-primary hidden sm:block">
            ProLink
          </span>
        </Link>

        {/* Search */}
        <div ref={searchWrapRef} className="relative flex-1 max-w-md">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-bg-card-hover border border-border rounded-full px-3 py-1.5 focus-within:border-brand focus-within:shadow-glow transition-all"
          >
            <Search size={16} className="text-text-muted shrink-0" />
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => search.trim() && setSuggestionsOpen(true)}
              placeholder="Поиск людей, навыков, компаний"
              className="w-full min-w-0 bg-transparent border-none outline-none px-2 text-sm text-text-primary placeholder:text-text-muted"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSuggestionsOpen(false);
                }}
                className="p-1 text-text-muted hover:text-text-primary"
              >
                ×
              </button>
            )}
          </form>
          {suggestionsOpen && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 bg-bg-card border border-border shadow-card-hover rounded-card py-1 z-50 max-h-80 overflow-y-auto animate-in zoom-in">
              <p className="px-3 py-1.5 text-[11px] uppercase tracking-wide text-text-muted font-semibold">
                Люди
              </p>
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSuggestionsOpen(false);
                    setSearch("");
                    router.push(`/profile/${s.id}`);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-bg-card-hover text-left transition-colors"
                >
                  <Avatar src={s.avatarUrl || undefined} fallback={s.firstName?.[0] || "U"} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                      {s.firstName} {s.lastName}
                    </p>
                    <p className="text-xs text-text-muted truncate">{s.headline}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`relative flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-lg text-[11px] leading-tight transition-all ${
                  active
                    ? "text-brand font-semibold bg-brand/5"
                    : "text-text-muted hover:bg-bg-card-hover hover:text-text-primary"
                }`}
              >
                <Icon active={active} />
                <span>{item.name}</span>
                {item.key === "notifications" && notifCount > 0 && (
                  <span className="absolute top-0.5 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {notifCount > 9 ? "9+" : notifCount}
                  </span>
                )}
                {active && (
                  <span className="absolute -bottom-2 left-2 right-2 h-0.5 rounded-full bg-brand" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Account */}
        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-bg-card-hover transition-colors text-text-muted"
            aria-label="Сменить тему"
            title="Сменить тему"
          >
            {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="relative flex items-center">
            <Link
              href={user ? `/profile/${user.id}` : "/login"}
              className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-full hover:bg-bg-card-hover transition-colors"
              title="Мой профиль"
            >
              <AvatarRing
                src={user?.avatarUrl || undefined}
                fallback={user?.firstName?.[0] || "P"}
                size="sm"
                online
              />
              <span className="text-xs font-medium text-text-primary hidden lg:block max-w-[80px] truncate">
                {user?.firstName}
              </span>
            </Link>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-full hover:bg-bg-card-hover text-text-muted transition-colors"
              aria-label="Меню профиля"
            >
              <ChevronDown size={16} className={menuOpen ? "rotate-180 transition-transform" : "transition-transform"} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-bg-card border border-border shadow-card-hover rounded-card py-1.5 z-50 animate-in zoom-in">
                <div className="px-3 py-2 border-b border-border mb-1">
                  <p className="text-sm font-semibold text-text-primary truncate">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-text-muted truncate">{user?.headline}</p>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    router.push(user ? `/profile/${user.id}` : "/login");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-primary hover:bg-bg-card-hover transition-colors"
                >
                  <UserIcon size={16} /> Профиль
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    router.push("/analytics");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-primary hover:bg-bg-card-hover transition-colors"
                >
                  <Palette size={16} /> Аналитика
                </button>
                <button
                  onClick={() => {
                    setTheme(resolvedTheme === "light" ? "dark" : "light");
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-primary hover:bg-bg-card-hover transition-colors"
                >
                  {resolvedTheme === "light" ? <Moon size={16} /> : <Sun size={16} />}
                  <span>{resolvedTheme === "light" ? "Тёмная тема" : "Светлая тема"}</span>
                </button>
                <div className="border-t border-border my-1" />
                <button
                  onClick={() => {
                    logout();
                    router.replace("/login");
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={16} /> Выйти
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden flex items-center justify-around border-t border-border px-1 py-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] ${
                active ? "text-brand font-semibold" : "text-text-muted"
              }`}
            >
              <Icon active={active} />
              <span>{item.name}</span>
              {item.key === "notifications" && notifCount > 0 && (
                <span className="absolute top-0 right-1 w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                  {notifCount > 9 ? "9+" : notifCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
