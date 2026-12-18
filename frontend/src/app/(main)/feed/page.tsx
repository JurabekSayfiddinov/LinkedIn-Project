"use client";

import { useAuthStore } from "@/store/auth-store";

export default function FeedPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <h1 className="text-2xl font-bold">
        Welcome, {user?.firstName}!
      </h1>

      <p className="text-slate-500 mt-2">
        {user?.headline}
      </p>

      <p className="mt-4 text-green-600">
        Authentication successful
      </p>
    </div>
  );
}