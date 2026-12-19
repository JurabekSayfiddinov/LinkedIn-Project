import { Router } from "express";
import {
  listNotifications,
  readAllNotifications,
  readNotification,
  deleteNotification,
} from "../controllers/notifications.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, listNotifications);
router.put("/read-all", authMiddleware, readAllNotifications);
router.put("/:id/read", authMiddleware, readNotification);
router.delete("/:id", authMiddleware, deleteNotification);

export default router;
