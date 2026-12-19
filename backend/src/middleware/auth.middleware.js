import jwt from "jsonwebtoken";
import { readData } from "../utils/db.js";

export async function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  const token = authorization.split(" ")[1];

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  const users = await readData("users.json");

  const user = users.find(
    (item) => item.id === decoded.userId
  );

  if (!user) {
    return res.status(401).json({
      message: "User not found",
    });
  }

  req.user = user;

  next();
}

export async function optionalAuth(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return next();

  try {
    const token = authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const users = await readData("users.json");
    req.user = users.find((item) => item.id === decoded.userId) || null;
  } catch {
    req.user = null;
  }
  next();
}