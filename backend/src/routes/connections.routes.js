import { Router } from "express";
import {
  listConnections,
  listRequests,
  createConnection,
  updateConnection,
  deleteConnection,
} from "../controllers/connections.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, listConnections);
router.get("/requests", authMiddleware, listRequests);
router.post("/:userId", authMiddleware, createConnection);
router.put("/:id/:action", authMiddleware, updateConnection);
router.delete("/:id", authMiddleware, deleteConnection);

export default router;
