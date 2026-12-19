"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/header";
import { useAuthStore } from "@/store/auth-store";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const {
    user,
    initialized,
    fetchMe,
  } = useAuthStore();

  useEffect(() => {
    if (!initialized) {
      void fetchMe();
    }
  }, [initialized, fetchMe]);

  useEffect(() => {
    if (initialized && !user) {
      router.replace("/login");
    }
  }, [initialized, user, router]);

  if (!initialized || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-bg-page">
        <div className="w-10 h-10 rounded-full border-4 border-border border-t-brand animate-spin" />
        <span className="text-sm text-text-muted">Загрузка…</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-page">
      <Header />
      <main>{children}</main>
    </div>
  );
}
