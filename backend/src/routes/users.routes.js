import { Router } from "express";
import {
  getMe,
  putMe,
  getUserById,
  searchUsers,
  getSuggestions,
  upsertExperience,
  deleteExperience,
  upsertEducation,
  deleteEducation,
  toggleSkill,
  updateUrl,
  getAnalytics,
  endorseSkill,
} from "../controllers/users.controller.js";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, putMe);
router.get("/search", searchUsers);
router.get("/suggestions", authMiddleware, getSuggestions);
router.post("/me/experience", authMiddleware, upsertExperience);
router.put("/me/experience/:expId", authMiddleware, upsertExperience);
router.delete("/me/experience/:expId", authMiddleware, deleteExperience);

router.post("/me/education", authMiddleware, upsertEducation);
router.put("/me/education/:eduId", authMiddleware, upsertEducation);
router.delete("/me/education/:eduId", authMiddleware, deleteEducation);

router.post("/me/skills", authMiddleware, toggleSkill);
router.delete("/me/skills", authMiddleware, toggleSkill);
router.put("/me/url", authMiddleware, updateUrl);
router.get("/me/analytics", authMiddleware, getAnalytics);
router.post("/:id/skills/:skill/endorse", authMiddleware, endorseSkill);
router.get("/:id", optionalAuth, getUserById);

export default router;
