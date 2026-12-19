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

export async function toggleFollow(req, res) {
  const { type, id: followId } = req.params;
  const userId = req.user.id;
  const validTypes = ["user", "channel", "puzzle", "topic"];
  if (!validTypes.includes(type)) {
    fail("Invalid follow type", 400);
  }

  const follows = await readData("follows.json");
  const key = `${userId}:${type}:${followId}`;
  const exists = follows.find(
    (f) => `${f.followerId}:${f.followType}:${f.followId}` === key
  );

  if (exists) {
    const filtered = follows.filter(
      (f) => `${f.followerId}:${f.followType}:${f.followId}` !== key
    );
    await writeData("follows.json", filtered);

    if (type === "channel") {
      const channels = await readData("channels.json");
      const c = channels.find((ch) => ch.slug === followId);
      if (c) c.followers = Math.max(0, (c.followers || 0) - 1);
      await writeData("channels.json", channels);
    }

    res.status(200).json({ followed: false });
  } else {
    follows.push({
      id: id(),
      followerId: userId,
      followType: type,
      followId,
      createdAt: now(),
    });
    await writeData("follows.json", follows);

    if (type === "channel") {
      const channels = await readData("channels.json");
      const c = channels.find((ch) => ch.slug === followId);
      if (c) c.followers = (c.followers || 0) + 1;
      await writeData("channels.json", channels);
    }

    res.status(200).json({ followed: true });
  }
}

export async function getMyFollows(req, res) {
  const follows = await readData("follows.json");
  res.status(200).json(follows.filter((f) => f.followerId === req.user.id));
}
