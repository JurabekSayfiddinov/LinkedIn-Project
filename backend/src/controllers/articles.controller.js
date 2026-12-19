import { randomUUID } from "node:crypto";
import {
  readData,
  writeData,
} from "../utils/db.js";

function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

function now() {
  return new Date().toISOString();
}

function id() {
  return randomUUID();
}

function enrichArticle(article, viewerId) {
  const users = article._users;
  if (users) delete article._users;
  return {
    ...article,
    likes: typeof article.likes === "number" ? article.likes : 0,
    comments: article.comments || [],
    userLiked: viewerId ? (article.likedBy || []).includes(viewerId) : false,
    userSaved: viewerId ? (article.savedBy || []).includes(viewerId) : false,
    isOwn: viewerId ? article.authorId === viewerId : false,
  };
}

export async function listArticles(req, res) {
  const articles = await readData("articles.json");
  const { authorId = "" } = req.query;
  const viewerId = req.user?.id;
  const filtered = authorId
    ? articles.filter((a) => a.authorId === authorId)
    : articles;
  res.status(200).json(
    [...filtered]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((a) => enrichArticle({ ...a }, viewerId))
  );
}

export async function getArticle(req, res) {
  const articles = await readData("articles.json");
  const article = articles.find((a) => a.id === req.params.id);
  if (!article) {
    fail("Article not found", 404);
  }
  res.status(200).json(enrichArticle({ ...article }, req.user?.id));
}

export async function createArticle(req, res) {
  const articles = await readData("articles.json");
  const { title, coverImage, body } = req.body;
  if (!title?.trim() || !body?.trim()) {
    fail("Title and body are required", 400);
  }

  const article = {
    id: id(),
    authorId: req.user.id,
    authorName: `${req.user.firstName} ${req.user.lastName}`,
    authorAvatar: req.user.avatarUrl || "",
    authorHeadline: req.user.headline || "",
    title: title.trim(),
    coverImage: coverImage || "",
    body: body.trim(),
    readingTime: Math.ceil((body.trim().length / 5) / 200) || 1,
    likes: 0,
    likedBy: [],
    savedBy: [],
    createdAt: now(),
    comments: [],
  };

  articles.push(article);
  await writeData("articles.json", articles);

  res.status(201).json(enrichArticle({ ...article }, req.user.id));
}

export async function updateArticle(req, res) {
  const articles = await readData("articles.json");
  const idx = articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    fail("Article not found", 404);
  }

  if (articles[idx].authorId !== req.user.id) {
    fail("Forbidden", 403);
  }

  const { title, coverImage, body } = req.body;
  if (title !== undefined) articles[idx].title = title.trim();
  if (coverImage !== undefined) articles[idx].coverImage = coverImage;
  if (body !== undefined) {
    articles[idx].body = body.trim();
    articles[idx].readingTime = Math.ceil((body.trim().length / 5) / 200) || 1;
  }

  await writeData("articles.json", articles);
  res.status(200).json(enrichArticle({ ...articles[idx] }, req.user.id));
}

export async function deleteArticle(req, res) {
  const articles = await readData("articles.json");
  const idx = articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    fail("Article not found", 404);
  }

  if (articles[idx].authorId !== req.user.id) {
    fail("Forbidden", 403);
  }

  articles.splice(idx, 1);
  await writeData("articles.json", articles);

  res.status(200).json({ message: "Article deleted" });
}

export async function likeArticle(req, res) {
  const articles = await readData("articles.json");
  const idx = articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) fail("Article not found", 404);

  const article = articles[idx];
  article.likedBy = article.likedBy || [];
  const userId = req.user.id;
  const existing = article.likedBy.indexOf(userId);
  let liked;
  if (existing >= 0) {
    article.likedBy.splice(existing, 1);
    article.likes = Math.max(0, (article.likes || 0) - 1);
    liked = false;
  } else {
    article.likedBy.push(userId);
    article.likes = (article.likes || 0) + 1;
    liked = true;
  }
  await writeData("articles.json", articles);
  res.status(200).json({ liked, likes: article.likes });
}

export async function saveArticle(req, res) {
  const articles = await readData("articles.json");
  const idx = articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) fail("Article not found", 404);

  const article = articles[idx];
  article.savedBy = article.savedBy || [];
  const userId = req.user.id;
  const existing = article.savedBy.indexOf(userId);
  let saved;
  if (existing >= 0) {
    article.savedBy.splice(existing, 1);
    saved = false;
  } else {
    article.savedBy.push(userId);
    saved = true;
  }
  await writeData("articles.json", articles);
  res.status(200).json({ saved });
}

export async function addArticleComment(req, res) {
  const articles = await readData("articles.json");
  const idx = articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) fail("Article not found", 404);

  const { text } = req.body;
  if (!text?.trim()) fail("Comment text is required", 400);

  const comment = {
    id: id(),
    authorId: req.user.id,
    authorName: `${req.user.firstName} ${req.user.lastName}`,
    authorAvatar: req.user.avatarUrl || "",
    text: text.trim(),
    createdAt: now(),
  };

  articles[idx].comments = articles[idx].comments || [];
  articles[idx].comments.push(comment);
  await writeData("articles.json", articles);
  res.status(201).json(comment);
}
