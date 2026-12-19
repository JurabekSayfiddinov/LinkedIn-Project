import { Router } from "express";
import { authMiddleware, optionalAuth } from "../middleware/auth.middleware.js";
import * as controller from "../controllers/users.controller.js";

const router = Router();
router.get("/search", controller.searchUsers);
router.get("/me", authMiddleware, controller.getMe);
router.get("/:id", optionalAuth, (req, res, next) => {
  req.user ||= { id: null };
  next();
}, controller.getUser);
router.use(authMiddleware);
router.get("/suggestions", controller.getSuggestions);
router.put("/me", controller.updateProfile);
router.post("/me/experience", controller.addExperience);
router.put("/me/experience/:expId", controller.updateExperience);
router.delete("/me/experience/:expId", controller.deleteExperience);
router.post("/me/education", controller.addEducation);
router.put("/me/education/:eduId", controller.updateEducation);
router.delete("/me/education/:eduId", controller.deleteEducation);
router.post("/me/skills", controller.addSkill);
router.delete("/me/skills", controller.deleteSkill);
router.put("/me/url", controller.updateUrl);
router.get("/me/analytics", controller.getAnalytics);
router.post("/:id/skills/:skill/endorse", controller.endorseSkill);
export default router;
