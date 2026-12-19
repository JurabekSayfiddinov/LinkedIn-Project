import { randomUUID } from "node:crypto";
import {
  readData,
  writeData,
} from "../utils/db.js";

function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

function id() {
  return randomUUID();
}

function now() {
  return new Date().toISOString();
}

function enrichNews(n, viewerId) {
  return {
    ...n,
    likes: typeof n.likes === "number" ? n.likes : (n.likes || []).length,
    readers: n.readers || 0,
    userLiked: viewerId ? (n.likedBy || []).includes(viewerId) : false,
    userSaved: viewerId ? (n.savedBy || []).includes(viewerId) : false,
    isOwn: viewerId ? n.authorId === viewerId : false,
  };
}

export async function listNews(req, res) {
  const { limit, q = "", topic = "", saved } = req.query;
  const news = await readData("news.json");
  const viewerId = req.user?.id;
  const term = String(q).toLowerCase().trim();

  let filtered = news
    .filter((n) => !n.expandMore)
    .filter((n) => {
      if (topic && n.topic !== topic) return false;
      if (saved === "true" && !(n.savedBy || []).includes(viewerId || "")) {
        return false;
      }
      if (
        term &&
        !`${n.headline || ""} ${n.summary || ""} ${n.content || ""} ${n.topic || ""}`
          .toLowerCase()
          .includes(term)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (limit) filtered = filtered.slice(0, parseInt(limit, 10));

  res.status(200).json(filtered.map((n) => enrichNews(n, viewerId)));
}

export async function getNews(req, res) {
  const news = await readData("news.json");
  const item = news.find((n) => n.id === req.params.id);
  if (!item) {
    fail("News not found", 404);
  }

  item.readers = (item.readers || 0) + 1;
  await writeData("news.json", news);

  res.status(200).json(enrichNews(item, req.user?.id));
}

export async function createNews(req, res) {
  const news = await readData("news.json");
  const {
    headline,
    summary = "",
    content = "",
    coverImage = "",
    videoUrl = "",
    topic = "Технологии",
  } = req.body;

  if (!headline?.trim()) {
    fail("Headline is required", 400);
  }
  if (!content?.trim() && !coverImage && !videoUrl) {
    fail("Add content, a photo or a video", 400);
  }

  const item = {
    id: id(),
    headline: headline.trim(),
    summary: (summary || "").trim() || content.trim().slice(0, 140),
    coverImage,
    videoUrl,
    content: (content || "").trim(),
    author: `${req.user.firstName} ${req.user.lastName}`,
    authorId: req.user.id,
    authorAvatar: req.user.avatarUrl || "",
    topic,
    readers: 0,
    timeAgo: "только что",
    createdAt: now(),
    likes: 0,
    likedBy: [],
    savedBy: [],
  };

  news.unshift(item);
  await writeData("news.json", news);

  res.status(201).json(enrichNews(item, req.user.id));
}

export async function likeNews(req, res) {
  const news = await readData("news.json");
  const idx = news.findIndex((n) => n.id === req.params.id);
  if (idx === -1) {
    fail("News not found", 404);
  }

  const item = news[idx];
  item.likedBy = item.likedBy || [];
  const userId = req.user.id;
  const existing = item.likedBy.indexOf(userId);
  let liked;

  if (existing >= 0) {
    item.likedBy.splice(existing, 1);
    item.likes = Math.max(0, (item.likes || 0) - 1);
    liked = false;
  } else {
    item.likedBy.push(userId);
    item.likes = (item.likes || 0) + 1;
    liked = true;
  }

  await writeData("news.json", news);
  res.status(200).json({ liked, likes: item.likes });
}

export async function saveNews(req, res) {
  const news = await readData("news.json");
  const idx = news.findIndex((n) => n.id === req.params.id);
  if (idx === -1) {
    fail("News not found", 404);
  }

  const item = news[idx];
  item.savedBy = item.savedBy || [];
  const userId = req.user.id;
  const existing = item.savedBy.indexOf(userId);
  let saved;

  if (existing >= 0) {
    item.savedBy.splice(existing, 1);
    saved = false;
  } else {
    item.savedBy.push(userId);
    saved = true;
  }

  await writeData("news.json", news);
  res.status(200).json({ saved });
}

export async function listNewsComments(req, res) {
  const comments = await readData("newsComments.json").catch(() => []);
  res.status(200).json(
    comments.filter((c) => c.newsId === req.params.id)
  );
}

export async function createNewsComment(req, res) {
  const comments = await readData("newsComments.json").catch(() => []);
  const { text } = req.body;
  if (!text?.trim()) {
    fail("Comment text is required", 400);
  }

  const comment = {
    id: id(),
    newsId: req.params.id,
    authorId: req.user.id,
    authorName: `${req.user.firstName} ${req.user.lastName}`,
    authorAvatar: req.user.avatarUrl || "",
    text: text.trim(),
    createdAt: now(),
    likes: [],
  };

  comments.push(comment);
  await writeData("newsComments.json", comments);

  res.status(201).json(comment);
}

export async function deleteNewsComment(req, res) {
  const comments = await readData("newsComments.json").catch(() => []);
  const idx = comments.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    fail("Comment not found", 404);
  }
  if (comments[idx].authorId !== req.user.id) {
    fail("Forbidden", 403);
  }
  comments.splice(idx, 1);
  await writeData("newsComments.json", comments);
  res.status(200).json({ message: "Comment deleted" });
}
