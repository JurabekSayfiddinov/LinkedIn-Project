import { Router } from "express";

import {
  getConnections,
  getRequests,
  getSentRequests,
  sendRequest,
  acceptRequest,
  declineRequest,
  removeConnection,
} from "../controllers/connections.controller.js";

import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getConnections);
router.get("/requests", getRequests);
router.get("/sent", getSentRequests);

router.post("/:userId", sendRequest);
router.put("/:id/accept", acceptRequest);
router.put("/:id/decline", declineRequest);
router.delete("/:id", removeConnection);

export default router;