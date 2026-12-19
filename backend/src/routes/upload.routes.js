import { Router } from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readData } from "../utils/db.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, "../../uploads");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || "";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + ext);
  },
});

const allowed = (mimetype) =>
  mimetype.startsWith("image/") || mimetype.startsWith("video/");

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowed(file.mimetype)) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error("Only images and videos are allowed"), { status: 400 }));
    }
  },
});

const router = Router();

const uploadFields = upload.fields([
  { name: "file", maxCount: 1 },
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 },
]);

router.post("/", authMiddleware, uploadFields, async (req, res) => {
  const file =
    req.files?.file?.[0] ||
    req.files?.image?.[0] ||
    req.files?.video?.[0];

  if (!file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const base = `${req.protocol}://${req.get("host")}`;
  const url = `${base}/uploads/${file.filename}`;

  res.status(200).json({
    url,
    type: file.mimetype.startsWith("video/") ? "video" : "image",
  });
});

router.get("/posts", authMiddleware, async (req, res) => {
  try {
    const posts = await readData("posts.json");
    res.status(200).json(posts);
  } catch {
    res.status(200).json([]);
  }
});

export default router;
