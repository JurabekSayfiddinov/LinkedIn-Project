import { Router } from "express";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";
import * as controller from "../controllers/users.controller.js";

const router = Router();
router.get("/search", controller.searchUsers);
router.get("/me", authMiddleware, controller.getMe);
router.put("/me", authMiddleware, controller.updateProfile);
router.get("/suggestions", authMiddleware, controller.getSuggestions);
router.post("/me/experience", authMiddleware, controller.addExperience);
router.put("/me/experience/:expId", authMiddleware, controller.updateExperience);
router.delete("/me/experience/:expId", authMiddleware, controller.deleteExperience);
router.post("/me/education", authMiddleware, controller.addEducation);
router.put("/me/education/:eduId", authMiddleware, controller.updateEducation);
router.delete("/me/education/:eduId", authMiddleware, controller.deleteEducation);
router.post("/me/skills", authMiddleware, controller.addSkill);
router.delete("/me/skills", authMiddleware, controller.deleteSkill);
router.put("/me/url", authMiddleware, controller.updateUrl);
router.get("/me/analytics", authMiddleware, controller.getAnalytics);
router.post("/:id/skills/:skill/endorse", authMiddleware, controller.endorseSkill);
router.get("/:id", optionalAuth, controller.getUser);

export default router;
