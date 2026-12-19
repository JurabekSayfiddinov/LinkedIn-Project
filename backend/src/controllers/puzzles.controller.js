import { randomUUID } from "node:crypto";
import {
  readData,
  writeData,
} from "../utils/db.js";

function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

function now() {
  return new Date().toISOString();
}

function id() {
  return randomUUID();
}

export async function listPuzzles(req, res) {
  const puzzles = await readData("puzzles.json");
  const follows = await readData("follows.json").catch(() => []);
  const userId = req.user?.id;

  const followed = new Set(
    follows
      .filter((f) => f.followerId === userId && f.followType === "puzzle")
      .map((f) => f.followId)
  );

  const result = puzzles
    .map((p) => ({
      ...p,
      followed: followed.has(p.slug),
      completed: userId ? (p.completedBy || []).includes(userId) : false,
    }))
    .sort((a, b) => (b.followed === a.followed ? 0 : b.followed ? -1 : 1));

  res.status(200).json(result);
}

export async function getPuzzle(req, res) {
  const puzzles = await readData("puzzles.json");
  const puzzle = puzzles.find((p) => p.slug === req.params.slug);
  if (!puzzle) {
    fail("Puzzle not found", 404);
  }

  res.status(200).json({
    ...puzzle,
    completed: req.user
      ? (puzzle.completedBy || []).includes(req.user.id)
      : false,
  });
}

export async function completePuzzle(req, res) {
  const puzzles = await readData("puzzles.json");
  const idx = puzzles.findIndex((p) => p.slug === req.params.slug);
  if (idx === -1) {
    fail("Puzzle not found", 404);
  }

  const follows = await readData("follows.json").catch(() => []);
  const key = `${req.user.id}:puzzle:${req.params.slug}`;
  if (!follows.some((f) => `${f.followerId}:${f.followType}:${f.followId}` === key)) {
    follows.push({ id: id(), followerId: req.user.id, followType: "puzzle", followId: req.params.slug, createdAt: now() });
    await writeData("follows.json", follows);
    puzzles[idx].followers = (puzzles[idx].followers || 0) + 1;
  }

  puzzles[idx].completedBy = puzzles[idx].completedBy || [];
  if (!puzzles[idx].completedBy.includes(req.user.id)) {
    puzzles[idx].completedBy.push(req.user.id);
  }

  await writeData("puzzles.json", puzzles);
  res.status(200).json({ completed: true, streak: puzzles[idx].completedBy.length });
}
