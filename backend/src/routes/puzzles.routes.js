import { Router } from "express";
import {
  listPuzzles,
  getPuzzle,
  completePuzzle,
} from "../controllers/puzzles.controller.js";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", optionalAuth, listPuzzles);
router.get("/:slug", optionalAuth, getPuzzle);
router.post("/:slug/complete", authMiddleware, completePuzzle);

export default router;
