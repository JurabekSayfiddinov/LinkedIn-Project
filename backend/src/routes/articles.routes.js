import { Router } from "express";
import {
  listArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  likeArticle,
  saveArticle,
  addArticleComment,
} from "../controllers/articles.controller.js";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", optionalAuth, listArticles);
router.get("/:id", optionalAuth, getArticle);
router.post("/", authMiddleware, createArticle);
router.put("/:id", authMiddleware, updateArticle);
router.delete("/:id", authMiddleware, deleteArticle);
router.post("/:id/like", authMiddleware, likeArticle);
router.post("/:id/save", authMiddleware, saveArticle);
router.post("/:id/comments", authMiddleware, addArticleComment);

export default router;
