"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, BarChart3, Eye, Search, TrendingUp, Users,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { Card } from "@/components/ui";
import toast from "react-hot-toast";

interface AnalyticsData {
  profileViews: number;
  postImpressions: number;
  searchAppearances: number;
  chart: number[];
}

const DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [connections, setConnections] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [analyticsRes, connRes] = await Promise.all([
          api.get("/api/users/me/analytics"),
          api.get("/api/connections"),
        ]);
        if (cancelled) return;
        setData(analyticsRes.data);
        setConnections((connRes.data.connections || []).length);
      } catch (e) {
        toast.error(getErrorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const chart = data?.chart || [0, 0, 0, 0, 0, 0, 0];
  const maxVal = Math.max(1, ...chart);

  const stats = [
    {
      label: "Просмотры профиля",
      value: data?.profileViews ?? 0,
      icon: <Eye size={18} />,
      color: "bg-brand/10 text-brand",
      hint: "За последнее время",
    },
    {
      label: "Показы публикаций",
      value: data?.postImpressions ?? 0,
      icon: <BarChart3 size={18} />,
      color: "bg-emerald-500/10 text-emerald-600",
      hint: "Суммарно по вашим постам",
    },
    {
      label: "Появления в поиске",
      value: data?.searchAppearances ?? 0,
      icon: <Search size={18} />,
      color: "bg-amber-500/10 text-amber-600",
      hint: "Как вас находят",
    },
    {
      label: "Контакты",
      value: connections,
      icon: <Users size={18} />,
      color: "bg-violet-500/10 text-violet-600",
      hint: "Принятые приглашения",
    },
  ];

  return (
    <div className="max-w-[1080px] mx-auto px-3 sm:px-4 py-5">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-brand mb-4"
      >
        <ArrowLeft size={14} /> Назад к ленте
      </Link>

      <div className="mb-5">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <TrendingUp size={22} className="text-brand" /> Аналитика
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Следите за тем, как ваша активность влияет на видимость профиля и публикаций.
        </p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-card bg-bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {stats.map((s) => (
            <Card key={s.label} hover={false}>
              <div className="p-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                  {s.icon}
                </div>
                <div className="text-2xl font-bold text-text-primary">
                  {s.value.toLocaleString("ru-RU")}
                </div>
                <div className="text-xs font-semibold text-text-secondary mt-0.5">{s.label}</div>
                <div className="text-[11px] text-text-muted mt-0.5">{s.hint}</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-4">
        <Card hover={false} className="lg:col-span-2">
          <div className="p-5">
            <h2 className="text-base font-semibold text-text-primary mb-1">
              Просмотры профиля за неделю
            </h2>
            <p className="text-xs text-text-muted mb-5">
              Распределение просмотров по дням недели
            </p>
            <div className="flex items-end gap-3 h-48">
              {chart.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-semibold text-text-secondary">{v}</span>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-brand to-premium transition-all duration-500 hover:opacity-80"
                    style={{ height: `${Math.max(4, (v / maxVal) * 100)}%` }}
                    title={`${DAYS[i]}: ${v}`}
                  />
                  <span className="text-[11px] text-text-muted">{DAYS[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card hover={false}>
          <div className="p-5">
            <h2 className="text-base font-semibold text-text-primary mb-3">
              Как повысить охваты
            </h2>
            <ul className="space-y-3 text-xs text-text-secondary leading-relaxed">
              <li className="flex gap-2">
                <span className="text-brand">●</span> Публикуйте посты с фото и видео — они
                получают больше показов.
              </li>
              <li className="flex gap-2">
                <span className="text-brand">●</span> Заполните все разделы профиля: опыт,
                образование и навыки.
              </li>
              <li className="flex gap-2">
                <span className="text-brand">●</span> Отвечайте на комментарии и пишите статьи
                в разделе «Статьи».
              </li>
              <li className="flex gap-2">
                <span className="text-brand">●</span> Добавляйте контакты, чтобы ваши посты
                видели коллеги.
              </li>
            </ul>
            <Link
              href="/articles"
              className="mt-4 inline-flex text-xs font-semibold text-brand hover:underline"
            >
              Написать статью →
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
