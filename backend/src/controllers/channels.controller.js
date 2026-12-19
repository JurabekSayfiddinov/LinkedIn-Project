import {
  readData,
  writeData,
} from "../utils/db.js";

function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

export async function listChannels(req, res) {
  const channels = await readData("channels.json");
  const follows = await readData("follows.json").catch(() => []);
  const userId = req.user?.id;

  const followed = new Set(
    follows
      .filter((f) => f.followerId === userId && f.followType === "channel")
      .map((f) => f.followId)
  );

  const result = channels.map((c) => ({
    ...c,
    followed: followed.has(c.slug),
  }));

  res.status(200).json(result);
}

export async function getChannel(req, res) {
  const channels = await readData("channels.json");
  const channel = channels.find((c) => c.slug === req.params.slug);
  if (!channel) {
    fail("Channel not found", 404);
  }

  const posts = await readData("posts.json").catch(() => []);
  const news = await readData("news.json").catch(() => []);

  res.status(200).json({
    ...channel,
    posts: posts.filter((p) => p.channelSlug === channel.slug),
    news: news.filter((n) => n.topic === channel.name),
  });
}
