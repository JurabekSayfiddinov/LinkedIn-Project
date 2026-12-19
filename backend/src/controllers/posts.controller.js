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

const REACTION_TYPES = ["Like", "Celebrate", "Support", "Love", "Insightful", "Funny"];

export async function listPosts(req, res) {
  const { sort = "recent", page = "1", q = "", authorId = "" } = req.query;
  const posts = await readData("posts.json");
  const viewerId = req.user?.id;
  const hiddenKeys = viewerId
    ? await readData("hiddenPosts.json").catch(() => [])
    : [];

  const term = String(q).toLowerCase().trim();
  const visible = posts.filter((p) => {
    if (viewerId && hiddenKeys.includes(`${viewerId}:${p.id}`)) return false;
    if (authorId && p.authorId !== authorId) return false;
    if (
      term &&
      !`${p.text || ""} ${p.authorName || ""} ${p.headline || ""}`
        .toLowerCase()
        .includes(term)
    ) {
      return false;
    }
    return true;
  });

  const sorted = [...visible].sort((a, b) => {
    if (sort === "popular") {
      const scoreA = reactionCount(a) + (a.commentsCount || 0) + (a.reposts || 0);
      const scoreB = reactionCount(b) + (b.commentsCount || 0) + (b.reposts || 0);
      return scoreB - scoreA;
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const pageSize = 10;
  const pageNum = parseInt(page, 10) || 1;
  const start = (pageNum - 1) * pageSize;
  const pagePosts = sorted.slice(start, start + pageSize);

  const result = pagePosts.map((p) => enrichPost(p, viewerId));

  res.status(200).json({
    posts: result,
    hasMore: start + pageSize < sorted.length,
  });
}

function reactionCount(post) {
  const fromReactions = Object.values(post.reactions || {}).reduce(
    (sum, users) => sum + (users || []).length,
    0
  );
  return fromReactions || (post.likes || []).length;
}

function enrichPost(post, viewerId) {
  const userLiked = (post.likes || []).includes(viewerId || "");
  const userReaction = viewerId
    ? Object.entries(post.reactions || {}).find(([, users]) =>
        (users || []).includes(viewerId)
      )?.[0] || null
    : null;
  const userReposted = false;
  const userSaved = (post.saves || []).includes(viewerId || "");
  const userHidden = false;

  return {
    ...post,
    id: post.id,
    authorId: post.authorId,
    authorName: post.authorName,
    authorAvatar: post.authorAvatar || "",
    headline: post.headline || "",
    text: post.text || "",
    images: post.images || [],
    videoUrl: post.videoUrl || "",
    visibility: post.visibility || "public",
    createdAt: post.createdAt || now(),
    likes: post.likes || [],
    reactions: post.reactions || {},
    commentsCount: post.commentsCount || 0,
    reposts: post.reposts || 0,
    saves: post.saves || [],
    impressions: post.impressions || 0,
    isCompany: post.isCompany || false,
    companyLogo: post.companyLogo || "",
    companyVisitLink: post.companyVisitLink || "",
    userLiked,
    userReaction,
    userReposted,
    userSaved,
    userHidden,
  };
}

export async function createPost(req, res) {
  const posts = await readData("posts.json");
  const {
    text = "",
    images = [],
    videoUrl = "",
    visibility = "public",
    articleId = "",
  } = req.body;

  if (!(text || "").trim() && !images.length && !videoUrl && !articleId) {
    fail("Post must have text, image, or video", 400);
  }

  const post = {
    id: id(),
    authorId: req.user.id,
    authorName: `${req.user.firstName} ${req.user.lastName}`,
    authorAvatar: req.user.avatarUrl || "",
    headline: req.user.headline || "",
    text: (text || "").trim(),
    images,
    videoUrl,
    articleId,
    visibility,
    createdAt: now(),
    likes: [],
    reactions: {},
    commentsCount: 0,
    reposts: 0,
    saves: [],
    impressions: 0,
    isCompany: false,
  };

  posts.unshift(post);
  await writeData("posts.json", posts);

  res.status(201).json(enrichPost(post, req.user.id));
}

export async function getPost(req, res) {
  const posts = await readData("posts.json");
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) {
    fail("Post not found", 404);
  }

  if (req.user) {
    post.impressions = (post.impressions || 0) + 1;
    await writeData("posts.json", posts);
  }

  res.status(200).json(enrichPost(post, req.user?.id));
}

export async function updatePost(req, res) {
  const posts = await readData("posts.json");
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    fail("Post not found", 404);
  }

  if (posts[idx].authorId !== req.user.id) {
    fail("Forbidden", 403);
  }

  const { text, images, videoUrl } = req.body;
  posts[idx].text = text !== undefined ? text.trim() : posts[idx].text;
  if (images !== undefined) posts[idx].images = images;
  if (videoUrl !== undefined) posts[idx].videoUrl = videoUrl;

  await writeData("posts.json", posts);
  res.status(200).json(enrichPost(posts[idx], req.user.id));
}

export async function deletePost(req, res) {
  const posts = await readData("posts.json");
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    fail("Post not found", 404);
  }

  if (posts[idx].authorId !== req.user.id) {
    fail("Forbidden", 403);
  }

  posts.splice(idx, 1);
  await writeData("posts.json", posts);

  res.status(200).json({ message: "Post deleted" });
}

export async function reactPost(req, res) {
  const posts = await readData("posts.json");
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    fail("Post not found", 404);
  }

  const { type } = req.body;
  if (!REACTION_TYPES.includes(type)) {
    fail("Invalid reaction type", 400);
  }

  const post = posts[idx];
  const reactions = post.reactions || {};
  const userId = req.user.id;

  Object.values(reactions).forEach((users) => {
    const i = users.indexOf(userId);
    if (i >= 0) users.splice(i, 1);
  });

  if (!reactions[type]) reactions[type] = [];
  const typeUsers = reactions[type];
  const i = typeUsers.indexOf(userId);
  if (i >= 0) {
    typeUsers.splice(i, 1);
  } else {
    typeUsers.push(userId);
  }

  post.reactions = reactions;
  post.likes = Array.from(
    new Set(Object.values(reactions).flatMap((users) => users || []))
  );
  await writeData("posts.json", posts);

  res.status(200).json({
    reactions: post.reactions,
    likes: post.likes,
    post: enrichPost(post, userId),
  });
}

export async function repostPost(req, res) {
  const posts = await readData("posts.json");
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    fail("Post not found", 404);
  }

  posts[idx].reposts = (posts[idx].reposts || 0) + 1;
  await writeData("posts.json", posts);

  res.status(200).json({ reposts: posts[idx].reposts });
}

export async function savePost(req, res) {
  const posts = await readData("posts.json");
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    fail("Post not found", 404);
  }

  const post = posts[idx];
  const userId = req.user.id;
  const i = (post.saves || []).indexOf(userId);
  if (i >= 0) {
    post.saves.splice(i, 1);
  } else {
    post.saves = post.saves || [];
    post.saves.push(userId);
  }

  await writeData("posts.json", posts);
  res.status(200).json({ saved: i < 0 });
}

export async function hidePost(req, res) {
  const posts = await readData("posts.json");
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    fail("Post not found", 404);
  }

  const hidden = await readData("hiddenPosts.json").catch(() => []);
  const key = `${req.user.id}:${req.params.id}`;
  if (!hidden.includes(key)) {
    hidden.push(key);
    await writeData("hiddenPosts.json", hidden);
  }

  res.status(200).json({ message: "Post hidden" });
}

export async function listComments(req, res) {
  const comments = await readData("comments.json");
  const postComments = comments
    .filter((c) => c.postId === req.params.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const viewerId = req.user?.id;
  const result = postComments.map((c) => ({
    ...c,
    userLiked: (c.likes || []).includes(viewerId || ""),
  }));

  res.status(200).json(result);
}

export async function createComment(req, res) {
  const comments = await readData("comments.json");
  const { text } = req.body;
  if (!text?.trim()) {
    fail("Comment text is required", 400);
  }

  const comment = {
    id: id(),
    postId: req.params.id,
    authorId: req.user.id,
    authorName: `${req.user.firstName} ${req.user.lastName}`,
    authorAvatar: req.user.avatarUrl || "",
    text: text.trim(),
    createdAt: now(),
    likes: [],
    replies: [],
  };

  comments.push(comment);
  await writeData("comments.json", comments);

  const posts = await readData("posts.json");
  const pIdx = posts.findIndex((p) => p.id === req.params.id);
  if (pIdx >= 0) {
    posts[pIdx].commentsCount = (posts[pIdx].commentsCount || 0) + 1;
    await writeData("posts.json", posts);
  }

  res.status(201).json(comment);
}

export async function deleteComment(req, res) {
  const comments = await readData("comments.json");
  const idx = comments.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    fail("Comment not found", 404);
  }

  if (comments[idx].authorId !== req.user.id) {
    fail("Forbidden", 403);
  }

  const removed = comments.splice(idx, 1)[0];
  await writeData("comments.json", comments);

  const posts = await readData("posts.json").catch(() => []);
  const pIdx = posts.findIndex((p) => p.id === removed.postId);
  if (pIdx >= 0) {
    posts[pIdx].commentsCount = Math.max(0, (posts[pIdx].commentsCount || 1) - 1);
    await writeData("posts.json", posts);
  }

  res.status(200).json({ message: "Comment deleted" });
}

export async function likeComment(req, res) {
  const comments = await readData("comments.json");
  const idx = comments.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    fail("Comment not found", 404);
  }

  const comment = comments[idx];
  const userId = req.user.id;
  const i = (comment.likes || []).indexOf(userId);
  if (i >= 0) {
    comment.likes.splice(i, 1);
  } else {
    comment.likes = comment.likes || [];
    comment.likes.push(userId);
  }

  await writeData("comments.json", comments);
  res.status(200).json({ liked: i < 0 });
}
