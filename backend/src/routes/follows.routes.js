import { Router } from "express";
import {
  toggleFollow,
  getMyFollows,
} from "../controllers/follows.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/:type/:id", authMiddleware, toggleFollow);
router.delete("/:type/:id", authMiddleware, toggleFollow);
router.get("/me", authMiddleware, getMyFollows);

export default router;
