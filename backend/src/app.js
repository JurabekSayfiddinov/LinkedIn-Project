import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import {
  errorMiddleware,
} from "./middleware/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "LinkedIn Clone API is running",
  });
});

app.use("/api/auth", authRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

app.use(errorMiddleware);

export default app;