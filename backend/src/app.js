import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import authRoutes from "./routes/auth.routes.js";
import usersRoutes from "./routes/users.routes.js";
import postsRoutes from "./routes/posts.routes.js";
import articlesRoutes from "./routes/articles.routes.js";
import connectionsRoutes from "./routes/connections.routes.js";
import followsRoutes from "./routes/follows.routes.js";
import channelsRoutes from "./routes/channels.routes.js";
import newsRoutes from "./routes/news.routes.js";
import puzzlesRoutes from "./routes/puzzles.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import jobsRoutes from "./routes/jobs.routes.js";
import {
  errorMiddleware,
} from "./middleware/error.middleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, "../uploads");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

app.get("/", (req, res) => {
  res.json({
    message: "LinkedIn Clone API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/articles", articlesRoutes);
app.use("/api/connections", connectionsRoutes);
app.use("/api/follow", followsRoutes);
app.use("/api/channels", channelsRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/puzzles", puzzlesRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/jobs", jobsRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

app.use(errorMiddleware);

export default app;
