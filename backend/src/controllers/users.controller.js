import * as service from "../services/users.service.js";
import { randomUUID } from "node:crypto";
import { readData, writeData } from "../utils/db.js";

// GET PROFILE
export async function getUser(req, res) {
  const user = await service.getUser(
    req.params.id,
    req.user?.id ?? null
  );

  res.status(200).json(user);
}

// UPDATE PROFILE
export async function updateProfile(req, res) {
  const user = await service.updateProfile(
    req.user.id,
    req.body ?? {}
  );

  res.status(200).json({ user });
}

// SEARCH USERS
export async function searchUsers(req, res) {
  const users = await service.searchUsers(req.query.q);

  res.status(200).json(users);
}

// SUGGESTIONS
export async function getSuggestions(req, res) {
  const users = await service.getSuggestions(req.user.id);

  res.status(200).json(users);
}

// ADD EXPERIENCE
export async function addExperience(req, res) {
  const user = await service.addExperience(
    req.user.id,
    req.body ?? {}
  );

  res.status(201).json({ user, experience: user.experience });
}

// UPDATE EXPERIENCE
export async function updateExperience(req, res) {
  const user = await service.updateExperience(
    req.user.id,
    req.params.expId,
    req.body ?? {}
  );

  res.status(200).json({ user, experience: user.experience });
}

// DELETE EXPERIENCE
export async function deleteExperience(req, res) {
  const user = await service.deleteExperience(
    req.user.id,
    req.params.expId
  );

  res.status(200).json({ user, experience: user.experience });
}

// ADD EDUCATION
export async function addEducation(req, res) {
  const user = await service.addEducation(
    req.user.id,
    req.body ?? {}
  );

  res.status(201).json({ user, education: user.education });
}

// DELETE EDUCATION
export async function deleteEducation(req, res) {
  const user = await service.deleteEducation(
    req.user.id,
    req.params.eduId
  );

  res.status(200).json({ user, education: user.education });
}

// ADD SKILL
export async function addSkill(req, res) {
  const user = await service.addSkill(
    req.user.id,
    req.body?.skill
  );

  res.status(201).json({ user, skills: user.skills });
}

// DELETE SKILL
export async function deleteSkill(req, res) {
  const user = await service.deleteSkill(
    req.user.id,
    req.body?.skill
  );

  res.status(200).json({ user, skills: user.skills });
}


function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

// Compatibility for the original account and profile tools.
export async function getMe(req, res) {
  const { passwordHash, ...user } = req.user;
  res.status(200).json({ user });
}

export async function updateEducation(req, res) {
  const users = await readData("users.json");
  const user = users.find((item) => item.id === req.user.id);
  if (!user) fail("User not found", 404);
  const { school, degree = "", fieldOfStudy = "", startYear, endYear = "", grade = "", description = "" } = req.body ?? {};
  if (typeof school !== "string" || !school.trim() || typeof startYear !== "string" || !startYear.trim()) fail("School and start year are required");
  user.education ||= [];
  const fields = { school: school.trim(), degree, fieldOfStudy, startYear: startYear.trim(), endYear, grade, description };
  if (req.params.eduId) {
    const item = user.education.find((entry) => entry.id === req.params.eduId);
    if (!item) fail("Education not found", 404);
    Object.assign(item, fields);
  } else user.education.push({ id: randomUUID(), ...fields });
  await writeData("users.json", users);
  res.status(200).json({ education: user.education });
}

export async function updateUrl(req, res) {
  const users = await readData("users.json");
  const user = users.find((item) => item.id === req.user.id);
  if (!user) fail("User not found", 404);
  const urlSlug = typeof req.body?.urlSlug === "string" ? req.body.urlSlug.trim() : "";
  if (!urlSlug) fail("URL slug is required");
  if (users.some((item) => item.id !== user.id && item.urlSlug === urlSlug)) fail("URL slug already taken");
  user.urlSlug = urlSlug;
  await writeData("users.json", users);
  res.status(200).json({ urlSlug });
}

export async function getAnalytics(req, res) {
  const [posts, views] = await Promise.all([readData("posts.json").catch(() => []), readData("profileViews.json").catch(() => [])]);
  const recent = views.filter((view) => view.profileId === req.user.id && view.viewedAt >= new Date(Date.now() - 7 * 86400000).toISOString());
  const chart = Array(7).fill(0);
  recent.forEach((view) => { chart[new Date(view.viewedAt).getDay()] += 1; });
  res.status(200).json({ profileViews: views.filter((view) => view.profileId === req.user.id).length, postImpressions: posts.filter((post) => post.authorId === req.user.id).reduce((sum, post) => sum + (post.impressions || 0), 0), searchAppearances: 0, chart });
}

export async function endorseSkill(req, res) {
  const users = await readData("users.json");
  const target = users.find((item) => item.id === req.params.id);
  if (!target) fail("User not found", 404);
  if (!(target.skills || []).includes(req.params.skill)) fail("Skill not found", 404);
  const endorsements = await readData("endorsements.json").catch(() => []);
  const key = `${req.user.id}:${target.id}:${req.params.skill}`;
  if (endorsements.includes(key)) fail("Already endorsed");
  endorsements.push(key);
  await writeData("endorsements.json", endorsements);
  res.status(200).json({ message: "Skill endorsed" });
}