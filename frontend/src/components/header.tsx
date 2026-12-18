"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Home,
  Users,
  BriefcaseBusiness,
  MessageSquare,
  Bell,
  UserRound,
  Search,
  LogOut,
} from "lucide-react";

import { useAuthStore } from "@/store/auth-store";

const links = [
  { name: "Home", href: "/feed", icon: Home },
  { name: "Network", href: "/network", icon: Users },
  { name: "Jobs", href: "/jobs", icon: BriefcaseBusiness },
  { name: "Messages", href: "/messages", icon: MessageSquare },
  { name: "Notifications", href: "/notifications", icon: Bell },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
        <Link
          href="/feed"
          className="bg-blue-700 rounded-xl p-3 text-white"
        >
          <BriefcaseBusiness size={24} />
        </Link>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (search.trim()) {
              router.push(
                `/search?q=${encodeURIComponent(search.trim())}`
              );
            }
          }}
          className="flex flex-1 items-center bg-slate-100 rounded-lg px-3 max-w-xs"
        >
          <Search size={18} className="text-slate-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people"
            className="w-full min-w-0 p-2 outline-none"
          />
        </form>

        <nav className="flex flex-wrap items-center gap-4 md:ml-auto">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center text-xs gap-1 ${
                pathname === item.href
                  ? "text-blue-700"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <item.icon size={23} />
              {item.name}
            </Link>
          ))}

          <Link
            href={`/profile/${user?.id}`}
            className="flex flex-col items-center gap-1 text-xs text-slate-500"
          >
            <UserRound size={23} />
            Me
          </Link>

          <button
            aria-label="Logout"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="text-slate-500 hover:text-red-500"
          >
            <LogOut size={22} />
          </button>
        </nav>
      </div>
    </header>
  );
}