import { Router } from "express";

import {
  getJobs,
  getJobById,
  applyForJob,
} from "../controllers/jobs.controller.js";

import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getJobs);
router.get("/:id", getJobById);
router.post("/:id/apply", applyForJob);

export default router;