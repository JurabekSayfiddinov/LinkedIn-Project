"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Flame, Play, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Card } from "@/components/ui";
import PuzzleModal, { Puzzle } from "@/components/PuzzleModal";

export default function PuzzlesPage() {
  const user = useAuthStore((s) => s.user);
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Puzzle | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/api/puzzles");
      setPuzzles(res.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const solvedCount = puzzles.filter((p) => p.completed).length;
  const streak = Math.min(7, solvedCount * 2);

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-brand via-[#1b74d0] to-premium text-white p-6 sm:p-8 mb-5">
        <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-16 -left-10 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-white/70 font-semibold mb-1">
              ProLink Games
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">Головоломки</h1>
            <p className="text-sm text-white/80 mt-1.5 max-w-md">
              Тренируйте логику и внимание каждый день. Решайте головоломки и
              отслеживайте свой прогресс.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white/15 backdrop-blur rounded-xl px-4 py-3 text-center min-w-[100px]">
              <div className="flex items-center justify-center gap-1 text-amber-300">
                <Flame size={16} />
                <span className="text-xl font-bold">{streak}</span>
              </div>
              <p className="text-[10px] text-white/70 mt-0.5">серия дней</p>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-xl px-4 py-3 text-center min-w-[100px]">
              <div className="flex items-center justify-center gap-1">
                <Trophy size={16} className="text-amber-300" />
                <span className="text-xl font-bold">{solvedCount}</span>
              </div>
              <p className="text-[10px] text-white/70 mt-0.5">решено сегодня</p>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 rounded-card bg-bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {puzzles.map((p) => (
            <Card key={p.slug} hover={false} className="overflow-hidden">
              <div className="p-5 flex flex-col h-full">
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand/15 to-premium/15 border border-border flex items-center justify-center text-2xl shrink-0">
                    {p.icon || "🧩"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary">{p.title}</h3>
                      {p.completed && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-500/10 px-2 py-0.5 rounded-full">
                          <Check size={11} /> Решено
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-brand font-medium mt-0.5">{p.subtitle}</p>
                  </div>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed mt-3 flex-1">
                  {p.rules}
                </p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <div className="text-[11px] text-text-muted">
                    👥 {p.followers || 0} · 🏆 {(p.completedBy || []).length}
                  </div>
                  <button
                    onClick={() => {
                      setActive(p);
                      setOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-brand-dark transition-colors"
                  >
                    <Play size={13} /> {p.completed ? "Играть снова" : "Играть"}
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PuzzleModal
        open={open}
        onClose={() => setOpen(false)}
        puzzle={active}
        onCompleted={(p) => {
          setPuzzles((prev) =>
            prev.map((item) =>
              item.slug === p.slug
                ? {
                    ...item,
                    completed: true,
                    completedBy: [...(item.completedBy || []), user?.id || "me"],
                    followers: (item.followers || 0) + 1,
                  }
                : item
            )
          );
        }}
      />
    </div>
  );
}
