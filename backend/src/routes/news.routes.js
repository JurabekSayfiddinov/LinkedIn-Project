import { Router } from "express";
import {
  listNews,
  getNews,
  createNews,
  likeNews,
  saveNews,
  listNewsComments,
  createNewsComment,
  deleteNewsComment,
} from "../controllers/news.controller.js";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", optionalAuth, listNews);
router.post("/", authMiddleware, createNews);
router.get("/:id", optionalAuth, getNews);
router.post("/:id/like", authMiddleware, likeNews);
router.post("/:id/save", authMiddleware, saveNews);
router.get("/:id/comments", listNewsComments);
router.post("/:id/comments", authMiddleware, createNewsComment);
router.delete("/comments/:id", authMiddleware, deleteNewsComment);

export default router;
