"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pencil, Camera, Globe, MoreHorizontal, ShieldCheck, X, MapPin,
  GraduationCap, Briefcase, Plus, Check, Copy, Link2, MessageCircle,
  Trash2, Users, Eye, TrendingUp, Sparkles, ChevronRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import Avatar from "@/components/ui/Avatar";
import { Button, Card, Chip, ProgressBar, Badge } from "@/components/ui";
import Modal from "@/components/ui/Modal";
import { CoverBanner, COVER_DESIGNS } from "@/components/svg/covers";
import { EMPTY_ILLUSTRATIONS } from "@/components/svg/illustrations";
import toast from "react-hot-toast";

export default function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isOwn = !!profile && profile.id === currentUser?.id;

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [follows, setFollows] = useState<Set<string>>(new Set());
  const [analytics, setAnalytics] = useState<any>(null);
  const [following, setFollowing] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [lang, setLang] = useState("Русский");

  // modals
  const [editOpen, setEditOpen] = useState(false);
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlSlug, setUrlSlug] = useState("");
  const [expModal, setExpModal] = useState<{ open: boolean; item?: any }>({ open: false });
  const [eduModal, setEduModal] = useState<{ open: boolean; item?: any }>({ open: false });
  const [skillOpen, setSkillOpen] = useState(false);
  const [newSkill, setNewSkill] = useState("");

  const [avatarInputEl, setAvatarInputEl] = useState<HTMLInputElement | null>(null);
  const [coverInputEl, setCoverInputEl] = useState<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/api/users/${id}`);
      setProfile(res.data);
      setFollowing(!!res.data.isFollowing);
      setUrlSlug(res.data.urlSlug || "");
    } catch (err: any) {
      setError(err.response?.data?.message || "Не удалось загрузить профиль");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadSidebar = useCallback(async () => {
    const results = await Promise.allSettled([
      api.get("/api/users/suggestions"),
      api.get("/api/channels"),
      api.get("/api/follow/me"),
      api.get("/api/users/me/analytics"),
    ]);
    const [sugRes, chRes, folRes, anRes] = results;
    if (sugRes.status === "fulfilled") setSuggestions(sugRes.value.data || []);
    if (chRes.status === "fulfilled") setChannels(chRes.value.data || []);
    if (folRes.status === "fulfilled") {
      setFollows(
        new Set(
          (folRes.value.data || []).map(
            (f: any) => `${f.followType}:${f.followId}`
          )
        )
      );
    }
    if (anRes.status === "fulfilled") setAnalytics(anRes.value.data);
  }, []);

  useEffect(() => {
    loadProfile();
    loadSidebar();
  }, [loadProfile, loadSidebar]);

  const syncAuthUser = (patch: any) => {
    if (isOwn && currentUser) {
      setUser({ ...(currentUser as any), ...patch });
    }
  };

  const updateOwn = async (patch: any) => {
    const res = await api.put("/api/users/me", patch);
    const updatedUser = res.data.user;
    setProfile((prev: any) => ({ ...prev, ...updatedUser }));
    syncAuthUser(updatedUser);
    return updatedUser;
  };

  /* -------- Actions -------- */

  const toggleFollow = async () => {
    try {
      const res = await api.post(`/api/follow/user/${profile.id}`);
      setFollowing(res.data.followed);
      setProfile((prev: any) => ({
        ...prev,
        followersCount: Math.max(
          0,
          (prev.followersCount || 0) + (res.data.followed ? 1 : -1)
        ),
      }));
      toast.success(res.data.followed ? "Вы отслеживаете" : "Отслеживание отменено");
    } catch {
      toast.error("Ошибка");
    }
  };

  const handleConnect = async () => {
    if (connecting) return;
    setConnecting(true);
    try {
      if (profile.connectionStatus === "connected" && profile.connectionId) {
        await api.delete(`/api/connections/${profile.connectionId}`);
        setProfile((prev: any) => ({
          ...prev,
          connectionStatus: null,
          connectionId: null,
          connectionsCount: Math.max(0, (prev.connectionsCount || 1) - 1),
        }));
        toast.success("Контакт удалён");
      } else if (profile.connectionStatus === "pending-received" && profile.connectionId) {
        await api.put(`/api/connections/${profile.connectionId}/accept`);
        setProfile((prev: any) => ({
          ...prev,
          connectionStatus: "connected",
          connectionsCount: (prev.connectionsCount || 0) + 1,
        }));
        toast.success("Запрос принят");
      } else if (!profile.connectionStatus) {
        await api.post(`/api/connections/${profile.id}`);
        setProfile((prev: any) => ({ ...prev, connectionStatus: "pending-sent" }));
        toast.success("Запрос на контакт отправлен");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка");
    } finally {
      setConnecting(false);
    }
  };

  const toggleChannel = async (slug: string) => {
    try {
      const res = await api.post(`/api/follow/channel/${slug}`);
      setFollows((prev) => {
        const next = new Set(prev);
        if (res.data.followed) next.add(`channel:${slug}`);
        else next.delete(`channel:${slug}`);
        return next;
      });
    } catch {
      toast.error("Ошибка");
    }
  };

  const connectSuggestion = async (userId: string) => {
    try {
      await api.post(`/api/connections/${userId}`);
      setSuggestions((prev) =>
        prev.map((s) => (s.id === userId ? { ...s, _pending: true } : s))
      );
      toast.success("Запрос отправлен");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Ошибка";
      if (msg.toLowerCase().includes("already")) {
        setSuggestions((prev) =>
          prev.map((s) => (s.id === userId ? { ...s, _pending: true } : s))
        );
      }
      toast.error(msg);
    }
  };

  const uploadAvatar = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await api.post("/api/upload", fd);
      await updateOwn({ avatarUrl: up.data.url });
      toast.success("Фото профиля обновлено");
    } catch {
      toast.error("Ошибка загрузки");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const uploadCover = async (file: File) => {
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await api.post("/api/upload", fd);
      await updateOwn({ coverUrl: up.data.url });
      toast.success("Обложка обновлена");
    } catch {
      toast.error("Ошибка загрузки");
    } finally {
      setUploadingCover(false);
    }
  };

  const selectCoverDesign = async (designId: string) => {
    try {
      await updateOwn({ coverDesign: designId, coverUrl: "" });
      setCoverOpen(false);
      toast.success("Дизайн обложки обновлён");
    } catch {
      toast.error("Ошибка");
    }
  };

  const toggleOpenToWork = async () => {
    try {
      await updateOwn({ openToWork: !profile.openToWork });
      toast.success(
        !profile.openToWork ? "Статус «В поиске работы» включён" : "Статус выключен"
      );
    } catch {
      toast.error("Ошибка");
    }
  };

  const verifyProfile = async () => {
    try {
      await updateOwn({ verified: true });
      setVerifyOpen(false);
      toast.success("Профиль подтверждён ✓");
    } catch {
      toast.error("Ошибка");
    }
  };

  const saveUrl = async () => {
    if (!urlSlug.trim()) return;
    try {
      await api.put("/api/users/me/url", { urlSlug: urlSlug.trim() });
      setProfile((prev: any) => ({ ...prev, urlSlug: urlSlug.trim() }));
      syncAuthUser({ urlSlug: urlSlug.trim() });
      setUrlOpen(false);
      toast.success("URL-адрес обновлён");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка");
    }
  };

  const copyProfileUrl = async () => {
    try {
      await navigator.clipboard.writeText(
        `https://prolink.app/in/${profile.urlSlug || profile.id}`
      );
      toast.success("Ссылка скопирована");
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    try {
      const res = await api.post("/api/users/me/skills", { skill: newSkill.trim() });
      setProfile((prev: any) => ({ ...prev, skills: res.data.skills }));
      syncAuthUser({ skills: res.data.skills });
      setNewSkill("");
      setSkillOpen(false);
      toast.success("Навык добавлен");
    } catch {
      toast.error("Ошибка");
    }
  };

  const removeSkill = async (skill: string) => {
    try {
      const res = await api.delete("/api/users/me/skills", { data: { skill } });
      setProfile((prev: any) => ({ ...prev, skills: res.data.skills }));
      syncAuthUser({ skills: res.data.skills });
    } catch {
      toast.error("Ошибка");
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-pulse">
          <div className="lg:col-span-8 space-y-4">
            <div className="h-64 rounded-card bg-bg-card border border-border" />
            <div className="h-32 rounded-card bg-bg-card border border-border" />
            <div className="h-48 rounded-card bg-bg-card border border-border" />
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div className="h-28 rounded-card bg-bg-card border border-border" />
            <div className="h-64 rounded-card bg-bg-card border border-border" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-6">
        <Card hover={false}>
          <div className="flex flex-col items-center py-16 text-center">
            <EMPTY_ILLUSTRATIONS.error />
            <h3 className="text-lg font-semibold text-text-primary mt-3">Ошибка</h3>
            <p className="text-sm text-text-muted mt-1 mb-4">{error}</p>
            <Button onClick={() => router.push("/feed")}>На главную</Button>
          </div>
        </Card>
      </div>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const completion = Math.round(
    ([
      profile.firstName,
      profile.lastName,
      profile.headline,
      profile.location,
      profile.about,
      profile.avatarUrl,
      profile.school,
      profile.industry,
      (profile.skills || []).length > 0,
      (profile.experience || []).length > 0,
      (profile.education || []).length > 0,
    ].filter(Boolean).length /
      11) *
      100
  );

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-4 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main */}
        <div className="lg:col-span-8 space-y-4 min-w-0">
          {/* Header card */}
          <Card hover={false} className="overflow-hidden">
            <div className="relative h-52 sm:h-64">
              {profile.coverUrl ? (
                <img src={profile.coverUrl} alt="Обложка" className="w-full h-full object-cover" />
              ) : (
                <CoverBanner designId={profile.coverDesign || "gradient-circles"} />
              )}
              {isOwn && (
                <div className="absolute top-3 right-3 flex gap-2">
                  <input
                    ref={setCoverInputEl}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) uploadCover(e.target.files[0]);
                      e.target.value = "";
                    }}
                  />
                  <button
                    onClick={() => coverInputEl?.click()}
                    disabled={uploadingCover}
                    className="flex items-center gap-1.5 bg-black/45 backdrop-blur text-white text-xs font-medium px-3 py-1.5 rounded-full hover:bg-black/60 transition-colors"
                  >
                    <Camera size={13} />
                    {uploadingCover ? "Загрузка…" : "Обложка"}
                  </button>
                  <button
                    onClick={() => setCoverOpen(true)}
                    className="bg-black/45 backdrop-blur text-white text-xs font-medium px-3 py-1.5 rounded-full hover:bg-black/60 transition-colors"
                  >
                    Дизайн
                  </button>
                </div>
              )}
            </div>

            <div className="px-5 sm:px-6 pb-6">
              <div className="flex items-end justify-between -mt-12 sm:-mt-14 mb-3">
                <div className="relative">
                  <div
                    className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-bg-card shadow-card overflow-hidden bg-bg-card ${
                      profile.openToWork ? "ring-4 ring-green-500/50" : ""
                    }`}
                  >
                    <Avatar
                      src={profile.avatarUrl || undefined}
                      fallback={profile.firstName?.[0] || "U"}
                      size="xl"
                      className="!w-full !h-full"
                    />
                  </div>
                  {profile.openToWork && (
                    <span className="absolute bottom-2 right-2 w-5 h-5 rounded-full bg-green-500 border-2 border-bg-card" title="Open to Work" />
                  )}
                  {isOwn && (
                    <>
                      <input
                        ref={setAvatarInputEl}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) uploadAvatar(e.target.files[0]);
                          e.target.value = "";
                        }}
                      />
                      <button
                        onClick={() => avatarInputEl?.click()}
                        disabled={uploadingAvatar}
                        className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-bg-card border border-border shadow-card flex items-center justify-center text-text-secondary hover:text-brand transition-colors"
                        title="Изменить фото"
                      >
                        <Camera size={15} />
                      </button>
                    </>
                  )}
                </div>
                {isOwn && (
                  <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                    <Pencil size={13} /> Редактировать профиль
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-text-primary">{fullName}</h1>
                {profile.verified ? (
                  <Badge variant="success" className="!px-2 !py-0.5">
                    <ShieldCheck size={13} /> Подтверждён
                  </Badge>
                ) : isOwn ? (
                  <button
                    onClick={() => setVerifyOpen(true)}
                    className="flex items-center gap-1 text-[11px] border border-brand rounded-full px-2 py-0.5 text-brand hover:bg-brand/5 transition-colors"
                  >
                    <ShieldCheck size={12} /> Подтвердить за 2 минуты
                  </button>
                ) : null}
                {profile.openToWork && (
                  <Badge variant="success" className="!px-2 !py-0.5">
                    #OpenToWork
                  </Badge>
                )}
              </div>

              <p className="text-sm font-medium text-text-primary mt-1">
                {profile.headline || "Должность не указана"}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-text-secondary">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-text-muted" /> {profile.location}
                  </span>
                )}
                {profile.school && (
                  <span className="flex items-center gap-1">
                    <GraduationCap size={14} className="text-text-muted" /> {profile.school}
                  </span>
                )}
                <button
                  onClick={() => setContactOpen(true)}
                  className="text-brand hover:underline font-medium"
                >
                  Контактные сведения
                </button>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 mt-4">
                {isOwn ? (
                  <>
                    <Button size="sm" onClick={() => setEditOpen(true)}>
                      <Pencil size={13} /> Редактировать
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setAddSectionOpen(true)}>
                      <Plus size={13} /> Добавить раздел
                    </Button>
                    <Button
                      variant={profile.openToWork ? "primary" : "outline"}
                      size="sm"
                      onClick={toggleOpenToWork}
                    >
                      {profile.openToWork ? "✓ Open to Work" : "Open to Work"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={handleConnect}
                      loading={connecting}
                      variant={
                        profile.connectionStatus === "connected"
                          ? "outline"
                          : profile.connectionStatus === "pending-sent"
                          ? "outline"
                          : "primary"
                      }
                      disabled={profile.connectionStatus === "pending-sent"}
                    >
                      {profile.connectionStatus === "connected"
                        ? "✓ В контакте"
                        : profile.connectionStatus === "pending-sent"
                        ? "Запрос отправлен"
                        : profile.connectionStatus === "pending-received"
                        ? "Принять запрос"
                        : "+ Установить контакт"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleFollow}
                    >
                      {following ? "✓ Отслеживается" : "+ Отслеживать"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/messages?userId=${profile.id}`)}
                    >
                      <MessageCircle size={13} /> Написать
                    </Button>
                  </>
                )}
                <button className="p-2 rounded-full text-text-muted hover:bg-bg-card-hover hover:text-text-primary transition-colors">
                  <MoreHorizontal size={17} />
                </button>
              </div>

              {isOwn && (
                <div className="mt-4 p-3 rounded-xl bg-bg-card-hover border border-border">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-text-primary">Заполненность профиля</span>
                    <span className="font-bold text-brand">{completion}%</span>
                  </div>
                  <ProgressBar value={completion} color={completion >= 80 ? "success" : "brand"} className="h-1.5" />
                </div>
              )}
            </div>
          </Card>

          {/* Suggested for you (own) */}
          {isOwn &&
            !dismissed.has("suggestions") &&
            (!profile.industry || !profile.about) && (
              <Card hover={false}>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-text-primary">
                      Рекомендуем для вас
                    </h4>
                    <button
                      onClick={() => setDismissed((prev) => new Set(prev).add("suggestions"))}
                      className="text-text-muted hover:text-text-primary p-1"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {!profile.industry && (
                      <div className="border border-border rounded-xl p-3.5">
                        <div className="flex items-start gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-brand/10 text-brand flex items-center justify-center shrink-0">
                            <Briefcase size={17} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-text-primary">
                              В какой отрасли вы работаете?
                            </p>
                            <p className="text-[11px] text-text-muted mt-1">
                              Укажите отрасль — профиль станут чаще находить.
                            </p>
                            <Button size="sm" className="mt-2" onClick={() => setEditOpen(true)}>
                              Добавить отрасль
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                    {!profile.about && (
                      <div className="border border-border rounded-xl p-3.5">
                        <div className="flex items-start gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-premium/10 text-premium flex items-center justify-center shrink-0">
                            <Sparkles size={17} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-text-primary">
                              Добавьте общие сведения о себе
                            </p>
                            <p className="text-[11px] text-text-muted mt-1">
                              Краткое описание привлекает в 3,9 раза больше просмотров.
                            </p>
                            <Button size="sm" className="mt-2" onClick={() => setEditOpen(true)}>
                              Добавить сведения
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )}

          {/* Analytics */}
          <Card hover={false}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                  <TrendingUp size={15} className="text-brand" /> Аналитика
                </h4>
                <span className="text-[11px] text-text-muted">Видно только вам</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-bg-card-hover">
                  <div className="text-xl font-bold text-text-primary">
                    {analytics?.profileViews ?? profile.connectionsCount ?? 0}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">просмотров профиля</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-bg-card-hover">
                  <div className="text-xl font-bold text-text-primary">
                    {analytics?.postImpressions ?? 0}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">показов публикаций</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-bg-card-hover">
                  <div className="text-xl font-bold text-text-primary">
                    {analytics?.searchAppearances ?? 0}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">появлений в поиске</div>
                </div>
              </div>
              <Link
                href="/analytics"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline mt-3"
              >
                Подробная аналитика <ChevronRight size={13} />
              </Link>
            </div>
          </Card>

          {/* About */}
          <Card hover={false}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-text-primary">О себе</h4>
                {isOwn && (
                  <button
                    onClick={() => setEditOpen(true)}
                    className="p-1.5 rounded-full text-text-muted hover:text-brand hover:bg-bg-card-hover"
                  >
                    <Pencil size={14} />
                  </button>
                )}
              </div>
              {profile.about ? (
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                  {profile.about}
                </p>
              ) : (
                <p className="text-sm text-text-muted">
                  {isOwn
                    ? "Расскажите о своём опыте, целях и интересах."
                    : "Пользователь ещё не добавил описание."}
                </p>
              )}
            </div>
          </Card>

          {/* Experience */}
          <Card hover={false}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                  <Briefcase size={15} className="text-brand" /> Опыт работы
                </h4>
                {isOwn && (
                  <button
                    onClick={() => setExpModal({ open: true })}
                    className="flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                  >
                    <Plus size={14} /> Добавить
                  </button>
                )}
              </div>
              {(profile.experience || []).length === 0 ? (
                <div className="border border-dashed border-border rounded-xl p-6 text-center">
                  <p className="text-sm text-text-secondary mb-3">
                    Добавьте опыт работы, чтобы привлекать больше внимания.
                  </p>
                  {isOwn && (
                    <Button variant="outline" size="sm" onClick={() => setExpModal({ open: true })}>
                      <Plus size={13} /> Добавить место работы
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {profile.experience.map((exp: any) => (
                    <div key={exp.id} className="flex gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand/15 to-premium/15 text-brand flex items-center justify-center shrink-0">
                        <Briefcase size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary">{exp.title}</p>
                        <p className="text-xs text-text-secondary">
                          {exp.company}
                          {exp.employmentType ? ` · ${exp.employmentType}` : ""}
                          {exp.location ? ` · ${exp.location}` : ""}
                        </p>
                        <p className="text-xs text-text-muted">
                          {exp.startDate} — {exp.currentlyWorking ? "наст. время" : exp.endDate || "наст. время"}
                        </p>
                        {exp.description && (
                          <p className="text-sm text-text-secondary mt-1.5 leading-relaxed whitespace-pre-wrap">
                            {exp.description}
                          </p>
                        )}
                        {isOwn && (
                          <div className="flex gap-3 mt-1.5">
                            <button
                              onClick={() => setExpModal({ open: true, item: exp })}
                              className="text-[11px] font-medium text-brand hover:underline"
                            >
                              Изменить
                            </button>
                            <button
                              onClick={async () => {
                                try {
                                  await api.delete(`/api/users/me/experience/${exp.id}`);
                                  setProfile((prev: any) => ({
                                    ...prev,
                                    experience: prev.experience.filter((e: any) => e.id !== exp.id),
                                  }));
                                  toast.success("Удалено");
                                } catch {
                                  toast.error("Ошибка");
                                }
                              }}
                              className="text-[11px] font-medium text-red-500 hover:underline"
                            >
                              Удалить
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Education */}
          <Card hover={false}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                  <GraduationCap size={16} className="text-brand" /> Образование
                </h4>
                {isOwn && (
                  <button
                    onClick={() => setEduModal({ open: true })}
                    className="flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                  >
                    <Plus size={14} /> Добавить
                  </button>
                )}
              </div>
              {(profile.education || []).length === 0 ? (
                <div className="border border-dashed border-border rounded-xl p-6 text-center">
                  <p className="text-sm text-text-secondary mb-3">
                    Добавьте информацию об образовании.
                  </p>
                  {isOwn && (
                    <Button variant="outline" size="sm" onClick={() => setEduModal({ open: true })}>
                      <Plus size={13} /> Добавить образование
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {profile.education.map((edu: any) => (
                    <div key={edu.id} className="flex gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-premium/15 to-brand/15 text-premium flex items-center justify-center shrink-0">
                        <GraduationCap size={19} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary">{edu.school}</p>
                        <p className="text-xs text-text-secondary">
                          {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" · ")}
                        </p>
                        <p className="text-xs text-text-muted">
                          {edu.startYear} — {edu.endYear || "наст. время"}
                          {edu.grade ? ` · ${edu.grade}` : ""}
                        </p>
                        {edu.description && (
                          <p className="text-sm text-text-secondary mt-1.5">{edu.description}</p>
                        )}
                        {isOwn && (
                          <div className="flex gap-3 mt-1.5">
                            <button
                              onClick={() => setEduModal({ open: true, item: edu })}
                              className="text-[11px] font-medium text-brand hover:underline"
                            >
                              Изменить
                            </button>
                            <button
                              onClick={async () => {
                                try {
                                  await api.delete(`/api/users/me/education/${edu.id}`);
                                  setProfile((prev: any) => ({
                                    ...prev,
                                    education: prev.education.filter((e: any) => e.id !== edu.id),
                                  }));
                                  toast.success("Удалено");
                                } catch {
                                  toast.error("Ошибка");
                                }
                              }}
                              className="text-[11px] font-medium text-red-500 hover:underline"
                            >
                              Удалить
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Skills */}
          <Card hover={false}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-text-primary">Навыки</h4>
                {isOwn && (
                  <button
                    onClick={() => setSkillOpen(true)}
                    className="flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                  >
                    <Plus size={14} /> Добавить
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {(profile.skills || []).map((skill: string) => (
                  <Chip
                    key={skill}
                    onRemove={isOwn ? () => removeSkill(skill) : undefined}
                    className="!bg-brand/10 !text-brand !border-brand/20"
                  >
                    {skill}
                  </Chip>
                ))}
                {(profile.skills || []).length === 0 && (
                  <p className="text-sm text-text-muted">Навыки пока не добавлены.</p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Right column */}
        <aside className="lg:col-span-4 space-y-4">
          <Card hover={false}>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted mb-0.5">Язык профиля</p>
                <p className="text-sm font-semibold text-text-primary">{lang}</p>
              </div>
              {isOwn && (
                <button
                  onClick={() => {
                    const next = lang === "Русский" ? "English" : "Русский";
                    setLang(next);
                    toast.success(`Язык профиля: ${next}`);
                  }}
                  className="p-2 rounded-full text-text-muted hover:text-brand hover:bg-bg-card-hover"
                >
                  <Pencil size={14} />
                </button>
              )}
            </div>
          </Card>

          <Card hover={false}>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-text-muted">Общедоступный профиль и URL-адрес</p>
                {isOwn && (
                  <button
                    onClick={() => {
                      setUrlSlug(profile.urlSlug || "");
                      setUrlOpen(true);
                    }}
                    className="p-1.5 rounded-full text-text-muted hover:text-brand hover:bg-bg-card-hover"
                  >
                    <Pencil size={13} />
                  </button>
                )}
              </div>
              <p className="text-sm font-medium text-text-primary break-all">
                https://prolink.app/in/{profile.urlSlug || profile.id}
              </p>
              <button
                onClick={copyProfileUrl}
                className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-brand border border-brand/40 rounded-full py-2 hover:bg-brand/5 transition-colors"
              >
                <Copy size={13} /> Копировать ссылку
              </button>
            </div>
          </Card>

          {/* People you may know */}
          <Card hover={false}>
            <div className="p-4">
              <h4 className="text-sm font-semibold text-text-primary mb-3">
                Люди, которых вы можете знать
              </h4>
              <div className="space-y-3">
                {suggestions
                  .filter((s) => s.id !== profile.id)
                  .slice(0, 5)
                  .map((s) => (
                    <div key={s.id} className="flex items-start justify-between gap-2">
                      <Link href={`/profile/${s.id}`} className="flex items-start gap-2.5 min-w-0 flex-1">
                        <Avatar
                          src={s.avatarUrl || undefined}
                          fallback={s.firstName?.[0] || "U"}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-text-primary hover:text-brand truncate">
                            {s.firstName} {s.lastName}
                          </p>
                          <p className="text-[11px] text-text-muted line-clamp-2">
                            {s.headline}
                          </p>
                          <p className="text-[10px] text-text-muted">· 2-й+</p>
                        </div>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        className="!px-2.5 !py-1 !text-[11px] shrink-0"
                        disabled={s._pending}
                        onClick={() => connectSuggestion(s.id)}
                      >
                        {s._pending ? "Отправлен" : "Установить контакт"}
                      </Button>
                    </div>
                  ))}
                {suggestions.filter((s) => s.id !== profile.id).length === 0 && (
                  <p className="text-xs text-text-muted">Пока нет рекомендаций.</p>
                )}
              </div>
              <Link
                href="/network"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline mt-3"
              >
                Показать все <ChevronRight size={13} />
              </Link>
            </div>
          </Card>

          {/* Pages for you */}
          <Card hover={false}>
            <div className="p-4">
              <h4 className="text-sm font-semibold text-text-primary mb-3">
                Страницы для вас
              </h4>
              <div className="space-y-3">
                {channels.slice(0, 4).map((c) => {
                  const active = follows.has(`channel:${c.slug}`);
                  return (
                    <div key={c.slug} className="flex items-center justify-between gap-2">
                      <Link href={`/channels/${c.slug}`} className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-bg-card-hover border border-border shrink-0">
                          {c.logo ? (
                            <img src={c.logo} alt={c.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-sm">📄</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-text-primary truncate hover:text-brand">
                            {c.name}
                          </p>
                          <p className="text-[11px] text-text-muted truncate">
                            {((c.followers || 0) + (active ? 1 : 0)).toLocaleString("ru-RU")} отслеживают
                          </p>
                        </div>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        className="!px-2.5 !py-1 !text-[11px] shrink-0"
                        onClick={() => toggleChannel(c.slug)}
                      >
                        {active ? "✓ Отслеживается" : "+ Отслеживать"}
                      </Button>
                    </div>
                  );
                })}
              </div>
              <Link
                href="/feed"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline mt-3"
              >
                Показать все <ChevronRight size={13} />
              </Link>
            </div>
          </Card>

          {/* Ad */}
          <Card hover={false} className="overflow-hidden">
            <div className="p-4 bg-gradient-to-br from-[#0a66c2] via-[#1b74d0] to-[#7c5cff] text-white">
              <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold mb-1">
                ProLink
              </p>
              <h4 className="text-base font-bold leading-snug mb-2">
                See who&apos;s hiring on ProLink
              </h4>
              <p className="text-xs text-white/80 mb-3">
                Тысячи вакансий от компаний, которые ищут таких специалистов, как вы.
              </p>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1 text-xs font-semibold bg-white text-brand rounded-full px-3 py-1.5 hover:bg-blue-50 transition-colors"
              >
                Найти работу <ChevronRight size={12} />
              </Link>
            </div>
          </Card>
        </aside>
      </div>

      {/* ================= Modals ================= */}

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        profile={profile}
        onSave={async (data) => {
          try {
            await updateOwn(data);
            setEditOpen(false);
            toast.success("Профиль обновлён");
          } catch {
            toast.error("Не удалось сохранить");
          }
        }}
      />

      <Modal open={addSectionOpen} onClose={() => setAddSectionOpen(false)} title="Добавить раздел" size="sm">
        <div className="space-y-2">
          {[
            { label: "Опыт работы", icon: Briefcase, action: () => { setAddSectionOpen(false); setExpModal({ open: true }); } },
            { label: "Образование", icon: GraduationCap, action: () => { setAddSectionOpen(false); setEduModal({ open: true }); } },
            { label: "Навыки", icon: Sparkles, action: () => { setAddSectionOpen(false); setSkillOpen(true); } },
          ].map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-brand/50 hover:bg-brand/5 transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
                <item.icon size={17} />
              </div>
              <span className="text-sm font-medium text-text-primary">{item.label}</span>
              <Plus size={15} className="ml-auto text-text-muted" />
            </button>
          ))}
        </div>
      </Modal>

      {/* Verify */}
      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="Подтверждение профиля" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            Подтвердите профиль, чтобы повысить доверие работодателей и получить значок ✓.
          </p>
          <div className="space-y-2.5">
            {["Подтвердите email", "Добавьте номер телефона", "Загрузите документ"].map((step, i) => (
              <div key={step} className="flex items-center gap-3 p-2.5 rounded-lg bg-bg-card-hover">
                <span className="w-6 h-6 rounded-full bg-green-500/15 text-green-600 flex items-center justify-center">
                  <Check size={13} />
                </span>
                <span className="text-sm text-text-primary">{step}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVerifyOpen(false)}>Позже</Button>
            <Button onClick={verifyProfile}>Подтвердить</Button>
          </div>
        </div>
      </Modal>

      {/* Cover design picker */}
      <Modal open={coverOpen} onClose={() => setCoverOpen(false)} title="Дизайн обложки" size="lg">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {COVER_DESIGNS.map((d) => (
            <button
              key={d.id}
              onClick={() => selectCoverDesign(d.id)}
              className={`group rounded-xl overflow-hidden border-2 transition-all ${
                profile.coverDesign === d.id && !profile.coverUrl
                  ? "border-brand ring-2 ring-brand/20"
                  : "border-border hover:border-brand/50"
              }`}
            >
              <div className="h-24">
                <CoverBanner designId={d.id} className="!h-24" />
              </div>
              <div className="px-2 py-1.5 text-[11px] font-medium text-text-primary bg-bg-card flex items-center justify-between">
                {d.name}
                {profile.coverDesign === d.id && !profile.coverUrl && (
                  <Check size={12} className="text-brand" />
                )}
              </div>
            </button>
          ))}
        </div>
      </Modal>

      {/* Contact info */}
      <Modal open={contactOpen} onClose={() => setContactOpen(false)} title="Контактные сведения" size="sm">
        <div className="space-y-3 text-sm">
          <div>
            <p className="text-[11px] text-text-muted uppercase tracking-wide">Email</p>
            <p className="text-text-primary">{profile.email || "Не указан"}</p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted uppercase tracking-wide">Локация</p>
            <p className="text-text-primary">{profile.location || "Не указана"}</p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted uppercase tracking-wide">Учебное заведение</p>
            <p className="text-text-primary">{profile.school || "Не указано"}</p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted uppercase tracking-wide">Профиль</p>
            <p className="text-text-primary break-all">
              https://prolink.app/in/{profile.urlSlug || profile.id}
            </p>
          </div>
        </div>
      </Modal>

      {/* URL edit */}
      <Modal open={urlOpen} onClose={() => setUrlOpen(false)} title="Изменить URL профиля" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-text-muted mb-1">Ваш адрес</label>
            <div className="flex items-center gap-1 border border-border rounded-lg px-3 py-2 bg-bg-card focus-within:border-brand">
              <span className="text-xs text-text-muted whitespace-nowrap">prolink.app/in/</span>
              <input
                value={urlSlug}
                onChange={(e) => setUrlSlug(e.target.value.replace(/\s+/g, "-").toLowerCase())}
                className="flex-1 min-w-0 bg-transparent text-sm text-text-primary outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setUrlOpen(false)}>Отмена</Button>
            <Button onClick={saveUrl}>Сохранить</Button>
          </div>
        </div>
      </Modal>

      {/* Skill add */}
      <Modal open={skillOpen} onClose={() => setSkillOpen(false)} title="Добавить навык" size="sm">
        <div className="space-y-4">
          <input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addSkill()}
            placeholder="Например, React"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSkillOpen(false)}>Отмена</Button>
            <Button onClick={addSkill} disabled={!newSkill.trim()}>Добавить</Button>
          </div>
        </div>
      </Modal>

      <ExperienceModal
        state={expModal}
        onClose={() => setExpModal({ open: false })}
        onSaved={(experience) => {
          setProfile((prev: any) => ({ ...prev, experience }));
          setExpModal({ open: false });
          toast.success("Опыт работы сохранён");
        }}
      />

      <EducationModal
        state={eduModal}
        onClose={() => setEduModal({ open: false })}
        onSaved={(education) => {
          setProfile((prev: any) => ({ ...prev, education }));
          setEduModal({ open: false });
          toast.success("Образование сохранено");
        }}
      />
    </div>
  );
}

/* ================= Modals with forms ================= */

function EditProfileModal({
  open,
  onClose,
  profile,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  profile: any;
  onSave: (data: any) => Promise<void>;
}) {
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        headline: profile.headline || "",
        location: profile.location || "",
        about: profile.about || "",
        school: profile.school || "",
        industry: profile.industry || "",
      });
    }
  }, [open, profile]);

  const set = (key: string, value: string) =>
    setForm((prev: any) => ({ ...prev, [key]: value }));

  return (
    <Modal open={open} onClose={onClose} title="Редактировать профиль" size="lg">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Имя</label>
            <input
              value={form.firstName || ""}
              onChange={(e) => set("firstName", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Фамилия</label>
            <input
              value={form.lastName || ""}
              onChange={(e) => set("lastName", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Заголовок профиля</label>
          <input
            value={form.headline || ""}
            onChange={(e) => set("headline", e.target.value)}
            placeholder="Например, Frontend Developer"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Локация</label>
            <input
              value={form.location || ""}
              onChange={(e) => set("location", e.target.value)}
              placeholder="Душанбе, Таджикистан"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Учебное заведение</label>
            <input
              value={form.school || ""}
              onChange={(e) => set("school", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Отрасль</label>
          <input
            value={form.industry || ""}
            onChange={(e) => set("industry", e.target.value)}
            placeholder="Информационные технологии"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">О себе</label>
          <textarea
            value={form.about || ""}
            onChange={(e) => set("about", e.target.value)}
            rows={4}
            placeholder="Расскажите о своём опыте и целях…"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none resize-y"
          />
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button
            loading={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(form);
              } finally {
                setSaving(false);
              }
            }}
            disabled={!form.firstName?.trim() || !form.lastName?.trim()}
          >
            Сохранить
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function ExperienceModal({
  state,
  onClose,
  onSaved,
}: {
  state: { open: boolean; item?: any };
  onClose: () => void;
  onSaved: (experience: any[]) => void;
}) {
  const item = state.item;
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (state.open) {
      setForm({
        title: item?.title || "",
        company: item?.company || "",
        employmentType: item?.employmentType || "Полная занятость",
        location: item?.location || "",
        startDate: item?.startDate || "",
        endDate: item?.endDate || "",
        currentlyWorking: !!item?.currentlyWorking,
        description: item?.description || "",
      });
    }
  }, [state.open, item]);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.title?.trim() || !form.company?.trim() || !form.startDate?.trim()) {
      toast.error("Заполните должность, компанию и дату начала");
      return;
    }
    setSaving(true);
    try {
      const url = item?.id
        ? `/api/users/me/experience/${item.id}`
        : "/api/users/me/experience";
      const res = item?.id
        ? await api.put(url, form)
        : await api.post(url, form);
      onSaved(res.data.experience || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={state.open} onClose={onClose} title={item ? "Изменить опыт работы" : "Добавить опыт работы"} size="md">
      <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
        <input
          value={form.title || ""}
          onChange={(e) => set("title", e.target.value)}
          placeholder="Должность *"
          className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
        />
        <input
          value={form.company || ""}
          onChange={(e) => set("company", e.target.value)}
          placeholder="Компания *"
          className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={form.employmentType || ""}
            onChange={(e) => set("employmentType", e.target.value)}
            placeholder="Тип занятости"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
          />
          <input
            value={form.location || ""}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Локация"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-text-muted mb-1">Начало *</label>
            <input
              value={form.startDate || ""}
              onChange={(e) => set("startDate", e.target.value)}
              placeholder="2024"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] text-text-muted mb-1">Окончание</label>
            <input
              value={form.endDate || ""}
              onChange={(e) => set("endDate", e.target.value)}
              placeholder="2026"
              disabled={form.currentlyWorking}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none disabled:opacity-50"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-text-secondary">
          <input
            type="checkbox"
            checked={!!form.currentlyWorking}
            onChange={(e) => set("currentlyWorking", e.target.checked)}
            className="accent-[var(--color-brand)]"
          />
          Работаю по настоящее время
        </label>
        <textarea
          value={form.description || ""}
          onChange={(e) => set("description", e.target.value)}
          rows={3}
          placeholder="Описание обязанностей и достижений"
          className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none resize-y"
        />
        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={save} loading={saving}>Сохранить</Button>
        </div>
      </div>
    </Modal>
  );
}

function EducationModal({
  state,
  onClose,
  onSaved,
}: {
  state: { open: boolean; item?: any };
  onClose: () => void;
  onSaved: (education: any[]) => void;
}) {
  const item = state.item;
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (state.open) {
      setForm({
        school: item?.school || "",
        degree: item?.degree || "",
        fieldOfStudy: item?.fieldOfStudy || "",
        startYear: item?.startYear || "",
        endYear: item?.endYear || "",
        grade: item?.grade || "",
        description: item?.description || "",
      });
    }
  }, [state.open, item]);

  const set = (k: string, v: string) => setForm((p: any) => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.school?.trim() || !form.startYear?.trim()) {
      toast.error("Укажите учебное заведение и год начала");
      return;
    }
    setSaving(true);
    try {
      const url = item?.id
        ? `/api/users/me/education/${item.id}`
        : "/api/users/me/education";
      const res = item?.id
        ? await api.put(url, form)
        : await api.post(url, form);
      onSaved(res.data.education || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={state.open} onClose={onClose} title={item ? "Изменить образование" : "Добавить образование"} size="md">
      <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
        <input
          value={form.school || ""}
          onChange={(e) => set("school", e.target.value)}
          placeholder="Учебное заведение *"
          className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={form.degree || ""}
            onChange={(e) => set("degree", e.target.value)}
            placeholder="Степень (бакалавр и т.д.)"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
          />
          <input
            value={form.fieldOfStudy || ""}
            onChange={(e) => set("fieldOfStudy", e.target.value)}
            placeholder="Специальность"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-text-muted mb-1">Год начала *</label>
            <input
              value={form.startYear || ""}
              onChange={(e) => set("startYear", e.target.value)}
              placeholder="2022"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] text-text-muted mb-1">Год окончания</label>
            <input
              value={form.endYear || ""}
              onChange={(e) => set("endYear", e.target.value)}
              placeholder="2026"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
            />
          </div>
        </div>
        <input
          value={form.grade || ""}
          onChange={(e) => set("grade", e.target.value)}
          placeholder="Оценка / GPA"
          className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none"
        />
        <textarea
          value={form.description || ""}
          onChange={(e) => set("description", e.target.value)}
          rows={3}
          placeholder="Описание, достижения, активности"
          className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-bg-card focus:border-brand outline-none resize-y"
        />
        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={save} loading={saving}>Сохранить</Button>
        </div>
      </div>
    </Modal>
  );
}
