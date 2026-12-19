import { Router } from "express";
import {
  listChannels,
  getChannel,
} from "../controllers/channels.controller.js";
import { optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", optionalAuth, listChannels);
router.get("/:slug", optionalAuth, getChannel);

export default router;
