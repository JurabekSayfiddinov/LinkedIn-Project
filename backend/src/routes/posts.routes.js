import { Router } from "express";
import {
  listPosts,
  createPost,
  getPost,
  updatePost,
  deletePost,
  reactPost,
  repostPost,
  savePost,
  hidePost,
  listComments,
  createComment,
  deleteComment,
  likeComment,
} from "../controllers/posts.controller.js";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", optionalAuth, listPosts);
router.post("/", authMiddleware, createPost);
router.get("/:id", optionalAuth, getPost);
router.put("/:id", authMiddleware, updatePost);
router.delete("/:id", authMiddleware, deletePost);

router.post("/:id/react", authMiddleware, reactPost);
router.post("/:id/repost", authMiddleware, repostPost);
router.post("/:id/save", authMiddleware, savePost);
router.post("/:id/hide", authMiddleware, hidePost);

router.get("/:id/comments", optionalAuth, listComments);
router.post("/:id/comments", authMiddleware, createComment);
router.delete("/comments/:id", authMiddleware, deleteComment);
router.post("/comments/:id/like", authMiddleware, likeComment);

export default router;
