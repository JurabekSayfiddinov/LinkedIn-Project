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

export async function listConnections(req, res) {
  const connections = await readData("connections.json");
  const users = await readData("users.json");
  const userId = req.user.id;

  const accepted = connections.filter(
    (c) => c.status === "accepted" && (c.userId === userId || c.connectedUserId === userId)
  );

  const result = accepted.map((c) => {
    const otherId = c.userId === userId ? c.connectedUserId : c.userId;
    const u = users.find((x) => x.id === otherId);
    if (!u) return null;
    const { passwordHash, ...safe } = u;
    return { ...safe, connectionId: c.id, connectedAt: c.createdAt };
  }).filter(Boolean);

  const sent = connections
    .filter((c) => c.userId === userId && c.status === "pending")
    .map((c) => {
      const u = users.find((x) => x.id === c.connectedUserId);
      if (!u) return null;
      const { passwordHash, ...safe } = u;
      return { ...safe, connectionId: c.id, direction: "sent", createdAt: c.createdAt };
    })
    .filter(Boolean);

  res.status(200).json({ connections: result, sent });
}

export async function listRequests(req, res) {
  const connections = await readData("connections.json");
  const users = await readData("users.json");
  const userId = req.user.id;

  const pending = connections.filter(
    (c) => c.connectedUserId === userId && c.status === "pending"
  );

  const result = pending.map((c) => {
    const u = users.find((x) => x.id === c.userId);
    if (!u) return null;
    const { passwordHash, ...safe } = u;
    return { ...safe, connectionId: c.id, createdAt: c.createdAt };
  }).filter(Boolean);

  res.status(200).json(result);
}

export async function createConnection(req, res) {
  const connections = await readData("connections.json");
  const users = await readData("users.json");
  const userId = req.user.id;
  const targetId = req.params.userId;

  if (targetId === userId) {
    fail("Cannot connect with yourself", 400);
  }

  const target = users.find((u) => u.id === targetId);
  if (!target) {
    fail("User not found", 404);
  }

  const exists = connections.find(
    (c) => (c.userId === userId && c.connectedUserId === targetId) ||
           (c.userId === targetId && c.connectedUserId === userId)
  );
  if (exists) {
    fail("Connection already exists", 400);
  }

  const conn = {
    id: id(),
    userId,
    connectedUserId: targetId,
    status: "pending",
    createdAt: now(),
  };

  connections.push(conn);
  await writeData("connections.json", connections);

  const notifications = await readData("notifications.json").catch(() => []);
  notifications.push({
    id: id(),
    userId: targetId,
    type: "connection",
    actorId: userId,
    actorName: `${req.user.firstName} ${req.user.lastName}`,
    message: "отправил вам запрос на контакт",
    read: false,
    createdAt: now(),
  });
  await writeData("notifications.json", notifications);

  res.status(201).json(conn);
}

export async function updateConnection(req, res) {
  const connections = await readData("connections.json");
  const { id: connId, action } = req.params;
  const userId = req.user.id;

  const idx = connections.findIndex((c) => c.id === connId);
  if (idx === -1) {
    fail("Connection not found", 404);
  }

  if (connections[idx].connectedUserId !== userId) {
    fail("Forbidden", 403);
  }

  if (action === "accept") {
    connections[idx].status = "accepted";
  } else if (action === "decline") {
    connections[idx].status = "declined";
  } else {
    fail("Invalid action", 400);
  }

  await writeData("connections.json", connections);
  res.status(200).json(connections[idx]);
}

export async function deleteConnection(req, res) {
  const connections = await readData("connections.json");
  const idx = connections.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    fail("Connection not found", 404);
  }

  const userId = req.user.id;
  if (connections[idx].userId !== userId && connections[idx].connectedUserId !== userId) {
    fail("Forbidden", 403);
  }

  connections.splice(idx, 1);
  await writeData("connections.json", connections);

  res.status(200).json({ message: "Connection deleted" });
}
