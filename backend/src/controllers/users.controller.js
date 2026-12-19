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

export async function getMe(req, res) {
  const user = req.user;
  res.status(200).json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    headline: user.headline || "",
    location: user.location || "",
    about: user.about || "",
    avatarUrl: user.avatarUrl || "",
    coverUrl: user.coverUrl || "",
    school: user.school || "",
    industry: user.industry || "",
    experience: user.experience || [],
    education: user.education || [],
    skills: user.skills || [],
    premium: user.premium || false,
    verified: user.verified || false,
    openToWork: user.openToWork || false,
    coverDesign: user.coverDesign || "gradient-circles",
    urlSlug: user.urlSlug || "",
    createdAt: user.createdAt || now(),
  });
}

export async function putMe(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const {
    firstName,
    lastName,
    headline,
    location,
    about,
    school,
    industry,
    avatarUrl,
    coverUrl,
    coverDesign,
    openToWork,
    verified,
    premium,
    urlSlug,
  } = req.body;

  const pickStr = (value, fallback) =>
    typeof value === "string" ? value.trim() : fallback;

  const updated = {
    ...users[idx],
    firstName: pickStr(firstName, users[idx].firstName) || users[idx].firstName,
    lastName: pickStr(lastName, users[idx].lastName) || users[idx].lastName,
    headline: pickStr(headline, users[idx].headline || ""),
    location: pickStr(location, users[idx].location || ""),
    about: pickStr(about, users[idx].about || ""),
    school: pickStr(school, users[idx].school || ""),
    industry: pickStr(industry, users[idx].industry || ""),
    avatarUrl: pickStr(avatarUrl, users[idx].avatarUrl || ""),
    coverUrl: pickStr(coverUrl, users[idx].coverUrl || ""),
    coverDesign: pickStr(coverDesign, users[idx].coverDesign || "gradient-circles"),
    openToWork:
      typeof openToWork === "boolean" ? openToWork : users[idx].openToWork || false,
    verified: typeof verified === "boolean" ? verified : users[idx].verified || false,
    premium: typeof premium === "boolean" ? premium : users[idx].premium || false,
    urlSlug: pickStr(urlSlug, users[idx].urlSlug || ""),
  };

  users[idx] = updated;
  await writeData("users.json", users);

  const { passwordHash, ...safe } = updated;
  res.status(200).json({ user: safe });
}

export async function getUserById(req, res) {
  const users = await readData("users.json");
  const user = users.find((u) => u.id === req.params.id);
  if (!user) {
    fail("User not found", 404);
  }

  // Record profile view if viewer is different and authenticated
  const viewerId = req.user?.id;
  if (viewerId && viewerId !== user.id) {
    const views = await readData("profileViews.json").catch(() => []);
    views.push({
      profileId: user.id,
      viewerId,
      viewedAt: now(),
    });
    await writeData("profileViews.json", views);
  }

  const { passwordHash, ...safe } = user;
  const connections = await readData("connections.json").catch(() => []);
  const follows = await readData("follows.json").catch(() => []);
  const connectionsCount = connections.filter(
    (c) =>
      c.status === "accepted" &&
      (c.userId === user.id || c.connectedUserId === user.id)
  ).length;
  const followersCount = follows.filter(
    (f) => f.followType === "user" && f.followId === user.id
  ).length;
  const existingConnection = viewerId
    ? connections.find(
        (c) =>
          (c.userId === viewerId && c.connectedUserId === user.id) ||
          (c.userId === user.id && c.connectedUserId === viewerId)
      )
    : null;
  const connectionStatus = existingConnection
    ? existingConnection.status === "accepted"
      ? "connected"
      : existingConnection.status === "pending"
      ? existingConnection.userId === viewerId
        ? "pending-sent"
        : "pending-received"
      : existingConnection.status
    : null;
  const connectionId = existingConnection?.id || null;
  const isFollowing = viewerId
    ? follows.some(
        (f) =>
          f.followType === "user" &&
          f.followId === user.id &&
          f.followerId === viewerId
      )
    : false;

  res.status(200).json({
    ...safe,
    experience: user.experience || [],
    education: user.education || [],
    skills: user.skills || [],
    premium: user.premium || false,
    verified: user.verified || false,
    openToWork: user.openToWork || false,
    coverDesign: user.coverDesign || "gradient-circles",
    urlSlug: user.urlSlug || "",
    school: user.school || "",
    industry: user.industry || "",
    connectionsCount,
    followersCount,
    connectionStatus,
    connectionId,
    isFollowing,
  });
}

export async function searchUsers(req, res) {
  const { q } = req.query;
  const users = await readData("users.json");
  const term = (q || "").toLowerCase().trim();

  let filtered = users;
  if (term) {
    filtered = users.filter(
      (u) =>
        (u.firstName + " " + u.lastName).toLowerCase().includes(term) ||
        (u.headline || "").toLowerCase().includes(term)
    );
  }

  res.status(200).json(
    filtered.map((u) => {
      const { passwordHash, ...safe } = u;
      return safe;
    })
  );
}

export async function getSuggestions(req, res) {
  const users = await readData("users.json");
  const currentId = req.user.id;

  const connections = await readData("connections.json").catch(() => []);
  const connectedIds = new Set();
  connections.forEach((c) => {
    if (c.status === "accepted") {
      if (c.userId === currentId) connectedIds.add(c.connectedUserId);
      if (c.connectedUserId === currentId) connectedIds.add(c.userId);
    }
  });

  const suggestions = users
    .filter((u) => u.id !== currentId && !connectedIds.has(u.id))
    .slice(0, 5)
    .map((u) => {
      const { passwordHash, ...safe } = u;
      return safe;
    });

  res.status(200).json(suggestions);
}

export async function upsertExperience(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const user = users[idx];
  const expId = req.params.expId;
  const {
    title,
    company,
    employmentType,
    startDate,
    endDate,
    location,
    description,
    currentlyWorking,
  } = req.body;

  if (!title || !company || !startDate) {
    fail("Title, company, and start date are required", 400);
  }

  let experience = user.experience || [];

  if (expId) {
    const expIdx = experience.findIndex((e) => e.id === expId);
    if (expIdx === -1) {
      fail("Experience not found", 404);
    }
    experience[expIdx] = {
      ...experience[expIdx],
      title: title.trim(),
      company: company.trim(),
      employmentType: employmentType || "",
      startDate: startDate.trim(),
      endDate: currentlyWorking ? "" : (endDate || "").trim(),
      location: location || "",
      description: description || "",
      currentlyWorking: currentlyWorking === true,
    };
  } else {
    const newExp = {
      id: id(),
      title: title.trim(),
      company: company.trim(),
      employmentType: employmentType || "",
      startDate: startDate.trim(),
      endDate: currentlyWorking ? "" : (endDate || "").trim(),
      location: location || "",
      description: description || "",
      currentlyWorking: currentlyWorking === true,
    };
    experience = [newExp, ...experience];
  }

  user.experience = experience;
  users[idx] = user;
  await writeData("users.json", users);

  res.status(200).json({ experience: user.experience });
}

export async function deleteExperience(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const user = users[idx];
  user.experience = (user.experience || []).filter(
    (e) => e.id !== req.params.expId
  );
  users[idx] = user;
  await writeData("users.json", users);

  res.status(200).json({ message: "Experience deleted" });
}

export async function upsertEducation(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const user = users[idx];
  const eduId = req.params.eduId;
  const { school, degree, fieldOfStudy, startYear, endYear, grade, description } = req.body;

  if (!school || !startYear) {
    fail("School and start year are required", 400);
  }

  let education = user.education || [];

  if (eduId) {
    const eduIdx = education.findIndex((e) => e.id === eduId);
    if (eduIdx === -1) {
      fail("Education not found", 404);
    }
    education[eduIdx] = {
      ...education[eduIdx],
      school: school.trim(),
      degree: degree || "",
      fieldOfStudy: fieldOfStudy || "",
      startYear: startYear.trim(),
      endYear: endYear || "",
      grade: grade || "",
      description: description || "",
    };
  } else {
    education.push({
      id: id(),
      school: school.trim(),
      degree: degree || "",
      fieldOfStudy: fieldOfStudy || "",
      startYear: startYear.trim(),
      endYear: endYear || "",
      grade: grade || "",
      description: description || "",
    });
  }

  user.education = education;
  users[idx] = user;
  await writeData("users.json", users);

  res.status(200).json({ education: user.education });
}

export async function deleteEducation(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const user = users[idx];
  user.education = (user.education || []).filter(
    (e) => e.id !== req.params.eduId
  );
  users[idx] = user;
  await writeData("users.json", users);

  res.status(200).json({ message: "Education deleted" });
}

export async function toggleSkill(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const user = users[idx];
  const { skill } = req.body;
  if (!skill) {
    fail("Skill is required", 400);
  }

  const skills = user.skills || [];
  if (skills.includes(skill)) {
    user.skills = skills.filter((s) => s !== skill);
  } else {
    user.skills = [...skills, skill];
  }

  users[idx] = user;
  await writeData("users.json", users);

  res.status(200).json({ skills: user.skills });
}

export async function endorseSkill(req, res) {
  const users = await readData("users.json");
  const target = users.find((u) => u.id === req.params.id);
  if (!target) {
    fail("User not found", 404);
  }

  const skill = req.params.skill;
  if (!target.skills || !target.skills.includes(skill)) {
    fail("Skill not found", 404);
  }

  const endorsements = await readData("endorsements.json").catch(() => []);
  const key = `${req.user.id}:${target.id}:${skill}`;
  if (endorsements.includes(key)) {
    fail("Already endorsed", 400);
  }

  endorsements.push(key);
  await writeData("endorsements.json", endorsements);

  res.status(200).json({ message: "Skill endorsed" });
}

export async function updateUrl(req, res) {
  const users = await readData("users.json");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) {
    fail("User not found", 404);
  }

  const { urlSlug } = req.body;
  if (!urlSlug) {
    fail("URL slug is required", 400);
  }

  const taken = users.some(
    (u) => u.id !== req.user.id && u.urlSlug === urlSlug
  );
  if (taken) {
    fail("URL slug already taken", 400);
  }

  users[idx].urlSlug = urlSlug;
  await writeData("users.json", users);

  res.status(200).json({ urlSlug });
}

export async function getAnalytics(req, res) {
  const userId = req.user.id;
  const posts = await readData("posts.json").catch(() => []);
  const views = await readData("profileViews.json").catch(() => []);

  const profileViews = views.filter((v) => v.profileId === userId).length;
  const postImpressions = posts
    .filter((p) => p.authorId === userId)
    .reduce((sum, p) => sum + (p.impressions || 0), 0);
  const searchAppearances = 0;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const recentViews = views.filter(
    (v) => v.profileId === userId && v.viewedAt >= sevenDaysAgo
  );
  const dailyViews = [0, 0, 0, 0, 0, 0, 0];
  recentViews.forEach((v) => {
    const day = new Date(v.viewedAt).getDay();
    dailyViews[day] += 1;
  });

  res.status(200).json({
    profileViews,
    postImpressions,
    searchAppearances,
    chart: dailyViews,
  });
}
