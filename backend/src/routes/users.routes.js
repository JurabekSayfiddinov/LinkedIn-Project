import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";

import * as controller from "../controllers/users.controller.js";

const router = Router();

router.use(authMiddleware);

// SEARCH
router.get("/search", controller.searchUsers);
router.get("/suggestions", controller.getSuggestions);

// PROFILE
router.put("/me", controller.updateProfile);

// EXPERIENCE
router.post("/me/experience", controller.addExperience);

router.put(
  "/me/experience/:expId",
  controller.updateExperience
);

router.delete(
  "/me/experience/:expId",
  controller.deleteExperience
);

// EDUCATION
router.post("/me/education", controller.addEducation);

router.delete(
  "/me/education/:eduId",
  controller.deleteEducation
);

// SKILLS
router.post("/me/skills", controller.addSkill);
router.delete("/me/skills", controller.deleteSkill);

// GET PROFILE
router.get("/:id", controller.getUser);

export default router;