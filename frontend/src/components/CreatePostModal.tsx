"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Image as ImageIcon, Video, FileText, Upload, X, Link2, Loader2,
} from "lucide-react";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui";
import toast from "react-hot-toast";

export type ComposerMode = "post" | "photo" | "video" | "article";

interface Props {
  open: boolean;
  initialMode?: ComposerMode;
  onClose: () => void;
  onPostCreated?: (post: any) => void;
  onArticleCreated?: (article: any) => void;
}

export default function CreatePostModal({
  open,
  initialMode = "post",
  onClose,
  onPostCreated,
  onArticleCreated,
}: Props) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<"post" | "article">("post");

  // Post state
  const [text, setText] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoLink, setVideoLink] = useState("");
  const [showLinkInputs, setShowLinkInputs] = useState(false);
  const [uploading, setUploading] = useState<"image" | "video" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Article state
  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [body, setBody] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);

  const [emojiOpen, setEmojiOpen] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setEmojiOpen(false);
    if (initialMode === "article") {
      setTab("article");
    } else {
      setTab("post");
      if (initialMode === "photo") {
        setTimeout(() => imageInputRef.current?.click(), 200);
      } else if (initialMode === "video") {
        setTimeout(() => videoInputRef.current?.click(), 200);
      }
    }
  }, [open, initialMode]);

  const resetAll = () => {
    setText("");
    setVisibility("public");
    setImages([]);
    setVideoUrl("");
    setImageUrl("");
    setVideoLink("");
    setShowLinkInputs(false);
    setTitle("");
    setCoverImage("");
    setBody("");
    setEmojiOpen(false);
  };

  const close = () => {
    resetAll();
    onClose();
  };

  const uploadFile = async (file: File, kind: "image" | "video") => {
    setUploading(kind);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/api/upload", fd);
      return res.data.url as string;
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Не удалось загрузить файл");
      return null;
    } finally {
      setUploading(null);
    }
  };

  const handleFiles = async (files: FileList | null, kind: "image" | "video") => {
    if (!files || files.length === 0) return;
    if (kind === "image") {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const url = await uploadFile(file, "image");
        if (url) urls.push(url);
      }
      if (urls.length) {
        setImages((prev) => [...prev, ...urls]);
        toast.success(`Загружено фото: ${urls.length}`);
      }
    } else {
      const url = await uploadFile(files[0], "video");
      if (url) {
        setVideoUrl(url);
        toast.success("Видео загружено");
      }
    }
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/api/upload", fd);
      setCoverImage(res.data.url);
      toast.success("Обложка загружена");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка загрузки");
    } finally {
      setUploadingCover(false);
    }
  };

  const addImageUrl = () => {
    if (!imageUrl.trim()) return;
    setImages((prev) => [...prev, imageUrl.trim()]);
    setImageUrl("");
  };

  const addVideoLink = () => {
    if (!videoLink.trim()) return;
    setVideoUrl(videoLink.trim());
    setVideoLink("");
  };

  const submitPost = async () => {
    if (!text.trim() && images.length === 0 && !videoUrl) {
      toast.error("Добавьте текст, фото или видео");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/api/posts", {
        text,
        images,
        videoUrl,
        visibility,
      });
      toast.success("Публикация создана 🎉");
      onPostCreated?.(res.data);
      close();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка публикации");
    } finally {
      setSubmitting(false);
    }
  };

  const submitArticle = async () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Заполните заголовок и текст статьи");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/api/articles", {
        title,
        body,
        coverImage,
      });
      const article = res.data;
      try {
        const postRes = await api.post("/api/posts", {
          text: `📝 Новая статья: «${article.title}»\n\n${article.body.slice(0, 160)}${article.body.length > 160 ? "…" : ""}`,
          articleId: article.id,
          visibility: "public",
        });
        onPostCreated?.(postRes.data);
      } catch {
        // article still created
      }
      toast.success("Статья опубликована 🎉");
      onArticleCreated?.(article);
      resetAll();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Ошибка публикации статьи");
    } finally {
      setSubmitting(false);
    }
  };

  const onEmoji = (e: EmojiClickData) => {
    if (tab === "post") setText((t) => t + e.emoji);
    else setBody((b) => b + e.emoji);
    setEmojiOpen(false);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={tab === "article" ? "Написать статью" : "Создать публикацию"}
      size="lg"
    >
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-bg-card-hover border border-border">
          <button
            onClick={() => setTab("post")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === "post" ? "bg-bg-card text-brand shadow-card" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <FileText size={15} /> Публикация
          </button>
          <button
            onClick={() => setTab("article")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === "article" ? "bg-bg-card text-brand shadow-card" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            ✍️ Статья
          </button>
        </div>

        <div className="flex items-start gap-3">
          <Avatar
            src={user?.avatarUrl || undefined}
            fallback={user?.firstName?.[0] || "U"}
            size="md"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-text-muted truncate">{user?.headline}</p>
          </div>
          {tab === "post" && (
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="border border-border rounded-lg px-2 py-1.5 text-xs bg-bg-card focus:border-brand outline-none"
            >
              <option value="public">🌍 Все</option>
              <option value="contacts">👥 Только контакты</option>
            </select>
          )}
        </div>

        {tab === "post" ? (
          <>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Что вы хотите обсудить?"
                rows={5}
                className="w-full border border-border rounded-xl p-3.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none resize-y"
              />
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEmojiOpen((v) => !v)}
                    className="px-2 py-1.5 rounded-lg text-base hover:bg-bg-card-hover transition-colors"
                    title="Эмодзи"
                  >
                    😀
                  </button>
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploading === "image" || images.length >= 6}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-brand hover:bg-brand/10 transition-colors disabled:opacity-50"
                  >
                    {uploading === "image" ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                    Фото
                  </button>
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={uploading === "video"}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-600 hover:bg-emerald-500/10 transition-colors disabled:opacity-50"
                  >
                    {uploading === "video" ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}
                    Видео
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLinkInputs((v) => !v)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      showLinkInputs ? "bg-brand/10 text-brand" : "text-text-secondary hover:bg-bg-card-hover"
                    }`}
                  >
                    <Link2 size={14} /> Ссылка
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("article")}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-600 hover:bg-amber-500/10 transition-colors"
                  >
                    ✍️ Статья
                  </button>
                </div>
                <span className="text-[11px] text-text-muted">{text.length} / 3000</span>
              </div>

              {emojiOpen && (
                <div className="absolute z-50 left-0 top-full mt-1">
                  <EmojiPicker
                    onEmojiClick={onEmoji}
                    width={300}
                    height={340}
                    previewConfig={{ showPreview: false }}
                  />
                </div>
              )}
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files, "image");
                e.target.value = "";
              }}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files, "video");
                e.target.value = "";
              }}
            />

            {showLinkInputs && (
              <div className="grid sm:grid-cols-2 gap-2">
                <div className="flex gap-1.5">
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="URL фото"
                    className="flex-1 min-w-0 border border-border rounded-lg px-2.5 py-2 text-xs bg-bg-card focus:border-brand outline-none"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addImageUrl}>
                    +
                  </Button>
                </div>
                <div className="flex gap-1.5">
                  <input
                    value={videoLink}
                    onChange={(e) => setVideoLink(e.target.value)}
                    placeholder="URL видео (mp4)"
                    className="flex-1 min-w-0 border border-border rounded-lg px-2.5 py-2 text-xs bg-bg-card focus:border-brand outline-none"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addVideoLink}>
                    +
                  </Button>
                </div>
              </div>
            )}

            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {images.map((img, i) => (
                  <div key={`${img}-${i}`} className="relative group">
                    <img
                      src={img}
                      alt={`Фото ${i + 1}`}
                      className="w-full h-24 object-cover rounded-lg border border-border"
                    />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-black/65 text-white rounded-full p-1 opacity-90 hover:bg-black"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {videoUrl && (
              <div className="relative">
                <video src={videoUrl} controls className="w-full max-h-60 rounded-xl bg-black border border-border" />
                <button
                  type="button"
                  onClick={() => setVideoUrl("")}
                  className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1.5"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button variant="outline" onClick={close}>
                Отмена
              </Button>
              <Button
                onClick={submitPost}
                loading={submitting}
                disabled={uploading !== null || (!text.trim() && images.length === 0 && !videoUrl)}
              >
                Опубликовать
              </Button>
            </div>
          </>
        ) : (
          <>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleCoverUpload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="relative rounded-xl overflow-hidden border border-border bg-bg-card-hover">
              {coverImage ? (
                <>
                  <img src={coverImage} alt="Обложка" className="w-full h-40 object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-2 right-2 bg-black/65 text-white rounded-full p-1.5"
                  >
                    <X size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="w-full h-32 flex flex-col items-center justify-center gap-1.5 text-text-muted hover:text-brand hover:bg-brand/5 transition-colors"
                >
                  {uploadingCover ? (
                    <Loader2 size={22} className="animate-spin" />
                  ) : (
                    <Upload size={22} />
                  )}
                  <span className="text-xs font-medium">
                    {uploadingCover ? "Загрузка обложки…" : "Добавить обложку статьи"}
                  </span>
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="или вставьте URL обложки"
                className="flex-1 border border-border rounded-lg px-3 py-2 text-xs bg-bg-card focus:border-brand outline-none"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => coverInputRef.current?.click()}
              >
                <Upload size={13} /> Файл
              </Button>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Заголовок статьи"
              className="w-full border border-border rounded-xl px-3.5 py-3 text-lg font-semibold bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none"
            />
            <div className="relative">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Напишите свою статью…"
                rows={10}
                className="w-full border border-border rounded-xl p-3.5 text-sm bg-bg-card focus:border-brand focus:ring-1 focus:ring-brand outline-none resize-y leading-relaxed"
              />
              {emojiOpen && (
                <div className="absolute z-50 left-0 bottom-full mb-1">
                  <EmojiPicker
                    onEmojiClick={onEmoji}
                    width={300}
                    height={340}
                    previewConfig={{ showPreview: false }}
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEmojiOpen((v) => !v)}
                className="px-2 py-1.5 rounded-lg text-base hover:bg-bg-card-hover transition-colors"
              >
                😀
              </button>
              <span className="text-[11px] text-text-muted">
                {body.trim() ? Math.ceil(body.trim().split(/\s+/).length / 200) || 1 : 0} мин чтения · {body.length} символов
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button variant="outline" onClick={close}>
                Отмена
              </Button>
              <Button
                onClick={submitArticle}
                loading={submitting}
                disabled={uploadingCover || !title.trim() || !body.trim()}
              >
                Опубликовать статью
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
