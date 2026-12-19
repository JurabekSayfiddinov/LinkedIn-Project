import { randomUUID } from "node:crypto";
import { readData, writeData } from "./db.js";

export async function createNotification({
  userId,
  type,
  fromUserId,
  postId,
}) {
  if (userId === fromUserId) return;

  const notifications = await readData("notifications.json");

  const notification = {
    id: randomUUID(),
    userId,
    type,
    fromUserId,
    actorId: fromUserId,
    ...(postId ? { postId } : {}),
    read: false,
    createdAt: new Date().toISOString(),
  };

  notifications.push(notification);

  await writeData("notifications.json", notifications);

  return notification;
}