import { randomUUID } from "node:crypto";
import { readData, writeData } from "../utils/db.js";

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

function publicUser(user) {
  const { passwordHash, email, ...profile } = user;
  return profile;
}

function ownUser(user) {
  return {
    ...publicUser(user),
    email: user.email,
  };
}

function findUser(users, id) {
  const user = users.find((item) => item.id === id);

  if (!user) {
    fail("User not found", 404);
  }

  return user;
}

async function changeUser(id, callback) {
  const users = await readData("users.json");

  const user = findUser(users, id);

  callback(user);

  await writeData("users.json", users);

  return ownUser(user);
}

// GET PROFILE
export async function getUser(id, currentUserId) {
  const users = await readData("users.json");
  const connections = await readData("connections.json");
  const follows = await readData("follows.json").catch(() => []);

  const user = findUser(users, id);

  const senderOf = (item) => item.senderId ?? item.userId;
  const receiverOf = (item) => item.receiverId ?? item.connectedUserId;

  const connectionsCount = connections.filter(
    (item) =>
      item.status === "accepted" &&
      (senderOf(item) === id || receiverOf(item) === id)
  ).length;

  const connection = currentUserId
    ? connections.find(
        (item) =>
          item.status !== "declined" &&
          ((senderOf(item) === currentUserId && receiverOf(item) === id) ||
            (receiverOf(item) === currentUserId && senderOf(item) === id))
      )
    : null;

  let connectionStatus = null;
  if (connection) {
    if (connection.status === "accepted") {
      connectionStatus = "connected";
    } else if (connection.status === "pending") {
      connectionStatus =
        senderOf(connection) === currentUserId
          ? "pending-sent"
          : "pending-received";
    }
  }

  const followersCount = follows.filter(
    (f) => f.followType === "user" && f.followId === id
  ).length;

  const isFollowing = currentUserId
    ? follows.some(
        (f) =>
          f.followerId === currentUserId &&
          f.followType === "user" &&
          f.followId === id
      )
    : false;

  return {
    ...(id === currentUserId ? ownUser(user) : publicUser(user)),
    connectionsCount,
    connectionStatus,
    connectionId: connection?.id || null,
    isFollowing,
    followersCount,
    connection: connection
      ? {
          ...connection,
          senderId: senderOf(connection),
          receiverId: receiverOf(connection),
        }
      : null,
  };
}

// UPDATE PROFILE
export async function updateProfile(id, data) {
  const fields = [
    "firstName",
    "lastName",
    "headline",
    "location",
    "about",
    "avatarUrl",
    "coverUrl",
    "school",
    "industry",
    "coverDesign",
    "urlSlug",
  ];

  return changeUser(id, (user) => {
    for (const field of ["openToWork", "verified", "premium"]) {
      if (data[field] === undefined) continue;
      if (typeof data[field] !== "boolean") fail(`Invalid ${field}`);
      user[field] = data[field];
    }

    for (const field of fields) {
      if (data[field] === undefined) continue;

      if (typeof data[field] !== "string") {
        fail(`Invalid ${field}`);
      }

      const value = data[field].trim();

      if (
        ["firstName", "lastName", "headline"].includes(field) &&
        !value
      ) {
        fail(`${field} is required`);
      }

      if (["avatarUrl", "coverUrl"].includes(field) && value) {
        try {
          const url = new URL(value);

          if (!["http:", "https:"].includes(url.protocol)) {
            fail(`Invalid ${field}`);
          }
        } catch {
          fail(`Invalid ${field}`);
        }
      }

      user[field] = value;
    }
  });
}

// SEARCH
export async function searchUsers(query) {
  const users = await readData("users.json");

  const q =
    typeof query === "string"
      ? query.trim().toLowerCase()
      : "";

  if (!q) return users.map(publicUser);

  return users
    .filter((user) =>
      `${user.firstName} ${user.lastName} ${user.headline}`
        .toLowerCase()
        .includes(q)
    )
    .map(publicUser);
}

// SUGGESTIONS
export async function getSuggestions(id) {
  const users = await readData("users.json");
  const connections = await readData("connections.json");

  const excluded = new Set([id]);

  for (const item of connections) {
    if (item.status === "declined") continue;

    if ((item.senderId ?? item.userId) === id) {
      excluded.add(item.receiverId ?? item.connectedUserId);
    }

    if ((item.receiverId ?? item.connectedUserId) === id) {
      excluded.add(item.senderId ?? item.userId);
    }
  }

  return users
    .filter((user) => !excluded.has(user.id))
    .map(publicUser);
}

// VALIDATION
function validate(data, required, optional = []) {
  const result = {};

  for (const field of required) {
    if (
      typeof data[field] !== "string" ||
      !data[field].trim()
    ) {
      fail(`${field} is required`);
    }

    result[field] = data[field].trim();
  }

  for (const field of optional) {
    if (
      data[field] !== undefined &&
      typeof data[field] !== "string"
    ) {
      fail(`Invalid ${field}`);
    }

    result[field] = data[field]?.trim() || "";
  }

  return result;
}

// ADD EXPERIENCE
export async function addExperience(id, data) {
  const fields = validate(
    data,
    ["title", "company", "startDate"],
    ["endDate", "description"]
  );

  return changeUser(id, (user) => {
    user.experience.push({
      id: randomUUID(),
      ...fields,
    });
  });
}

// UPDATE EXPERIENCE
export async function updateExperience(id, expId, data) {
  const fields = validate(
    data,
    ["title", "company", "startDate"],
    ["endDate", "description"]
  );

  return changeUser(id, (user) => {
    const item = user.experience.find(
      (exp) => exp.id === expId
    );

    if (!item) {
      fail("Experience not found", 404);
    }

    Object.assign(item, fields);
  });
}

// DELETE EXPERIENCE
export async function deleteExperience(id, expId) {
  return changeUser(id, (user) => {
    if (!user.experience.some((item) => item.id === expId)) {
      fail("Experience not found", 404);
    }

    user.experience = user.experience.filter(
      (item) => item.id !== expId
    );
  });
}

// ADD EDUCATION
export async function addEducation(id, data) {
  const fields = validate(
    data,
    ["school", "degree", "startYear"],
    ["endYear"]
  );

  return changeUser(id, (user) => {
    user.education.push({
      id: randomUUID(),
      ...fields,
    });
  });
}

// DELETE EDUCATION
export async function deleteEducation(id, eduId) {
  return changeUser(id, (user) => {
    if (!user.education.some((item) => item.id === eduId)) {
      fail("Education not found", 404);
    }

    user.education = user.education.filter(
      (item) => item.id !== eduId
    );
  });
}

// ADD SKILL
export async function addSkill(id, skill) {
  if (typeof skill !== "string" || !skill.trim()) {
    fail("Skill is required");
  }

  return changeUser(id, (user) => {
    const value = skill.trim();

    const exists = user.skills.some(
      (item) => item.toLowerCase() === value.toLowerCase()
    );

    if (exists) {
      fail("Skill already exists");
    }

    user.skills.push(value);
  });
}

// DELETE SKILL
export async function deleteSkill(id, skill) {
  if (typeof skill !== "string" || !skill.trim()) {
    fail("Skill is required");
  }

  return changeUser(id, (user) => {
    const value = skill.trim().toLowerCase();

    if (!user.skills.some((item) => item.toLowerCase() === value)) {
      fail("Skill not found", 404);
    }

    user.skills = user.skills.filter(
      (item) => item.toLowerCase() !== value
    );
  });
}