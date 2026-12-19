import { randomUUID } from "node:crypto";
import { readData, writeData } from "../utils/db.js";
import { createNotification } from "../utils/createNotification.js";

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

function publicUser(user) {
  const { passwordHash, email, ...profile } = user;
  return profile;
}

function connectionSender(connection) { return connection.senderId ?? connection.userId; }
function connectionReceiver(connection) { return connection.receiverId ?? connection.connectedUserId; }

// GET MY CONNECTIONS
export async function getConnections(userId) {
  const connections = await readData("connections.json");
  const users = await readData("users.json");

  return connections
    .filter(
      (item) =>
        item.status === "accepted" &&
        (connectionSender(item) === userId ||
          connectionReceiver(item) === userId)
    )
    .flatMap((connection) => {
      const otherId =
        connectionSender(connection) === userId
          ? connectionReceiver(connection)
          : connectionSender(connection);

      const user = users.find((item) => item.id === otherId);

      if (!user) return [];

      return [{
        ...connection,
        user: publicUser(user),
      }];
    });
}

// GET INCOMING REQUESTS
export async function getRequests(userId) {
  const connections = await readData("connections.json");
  const users = await readData("users.json");

  return connections
    .filter(
      (item) =>
        connectionReceiver(item) === userId &&
        item.status === "pending"
    )
    .flatMap((connection) => {
      const sender = users.find(
        (user) => user.id === connectionSender(connection)
      );

      if (!sender) return [];

      return [{
        ...connection,
        user: publicUser(sender),
      }];
    });
}

// SEND CONNECTION REQUEST
export async function sendRequest(senderId, receiverId) {
  if (senderId === receiverId) {
    fail("You cannot connect with yourself");
  }

  const users = await readData("users.json");

  if (!users.some((user) => user.id === receiverId)) {
    fail("User not found", 404);
  }

  const connections = await readData("connections.json");

  const existing = connections.find(
    (item) =>
      (
        (connectionSender(item) === senderId &&
          connectionReceiver(item) === receiverId) ||
        (connectionSender(item) === receiverId &&
          connectionReceiver(item) === senderId)
      ) &&
      item.status !== "declined"
  );

  if (existing) {
    fail("Connection already exists");
  }

  const newConnection = {
    id: randomUUID(),
    senderId,
    receiverId,
    userId: senderId,
    connectedUserId: receiverId,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  connections.push(newConnection);

  await writeData("connections.json", connections);

  await createNotification({
    userId: receiverId,
    fromUserId: senderId,
    type: "connection",
  });

  return newConnection;
}

// ACCEPT REQUEST
export async function acceptRequest(id, userId) {
  const connections = await readData("connections.json");

  const connection = connections.find(
    (item) => item.id === id
  );

  if (!connection) {
    fail("Connection not found", 404);
  }

  if (connectionReceiver(connection) !== userId) {
    fail("Forbidden", 403);
  }

  if (connection.status !== "pending") {
    fail("Request is no longer pending");
  }

  connection.status = "accepted";

  await writeData("connections.json", connections);

  await createNotification({
    userId: connectionSender(connection),
    fromUserId: userId,
    type: "accepted",
  });

  return connection;
}

// DECLINE REQUEST
export async function declineRequest(id, userId) {
  const connections = await readData("connections.json");

  const connection = connections.find(
    (item) => item.id === id
  );

  if (!connection) {
    fail("Connection not found", 404);
  }

  if (connectionReceiver(connection) !== userId) {
    fail("Forbidden", 403);
  }

  if (connection.status !== "pending") {
    fail("Request is no longer pending");
  }

  connection.status = "declined";

  await writeData("connections.json", connections);

  return connection;
}

// REMOVE CONNECTION
export async function removeConnection(id, userId) {
  const connections = await readData("connections.json");

  const connection = connections.find(
    (item) => item.id === id
  );

  if (!connection) {
    fail("Connection not found", 404);
  }

  if (
    connectionSender(connection) !== userId &&
    connectionReceiver(connection) !== userId
  ) {
    fail("Forbidden", 403);
  }

  const updatedConnections = connections.filter(
    (item) => item.id !== id
  );

  await writeData("connections.json", updatedConnections);

  return {
    message: "Connection removed successfully",
  };
}

export async function getSentRequests(userId) {
  const connections = await readData("connections.json");
  const users = await readData("users.json");

  return connections
    .filter(
      (connection) =>
        connectionSender(connection) === userId &&
        connection.status === "pending"
    )
    .flatMap((connection) => {
      const user = users.find(
        (user) => user.id === connectionReceiver(connection)
      );

      if (!user) return [];

      return [
        {
          ...connection,
          user: publicUser(user),
        },
      ];
    });
}