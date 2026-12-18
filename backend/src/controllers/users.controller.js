import * as service from "../services/users.service.js";

// GET PROFILE
export async function getUser(req, res) {
  const user = await service.getUser(
    req.params.id,
    req.user.id
  );

  res.status(200).json(user);
}

// UPDATE PROFILE
export async function updateProfile(req, res) {
  const user = await service.updateProfile(
    req.user.id,
    req.body ?? {}
  );

  res.status(200).json(user);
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

  res.status(201).json(user);
}

// UPDATE EXPERIENCE
export async function updateExperience(req, res) {
  const user = await service.updateExperience(
    req.user.id,
    req.params.expId,
    req.body ?? {}
  );

  res.status(200).json(user);
}

// DELETE EXPERIENCE
export async function deleteExperience(req, res) {
  const user = await service.deleteExperience(
    req.user.id,
    req.params.expId
  );

  res.status(200).json(user);
}

// ADD EDUCATION
export async function addEducation(req, res) {
  const user = await service.addEducation(
    req.user.id,
    req.body ?? {}
  );

  res.status(201).json(user);
}

// DELETE EDUCATION
export async function deleteEducation(req, res) {
  const user = await service.deleteEducation(
    req.user.id,
    req.params.eduId
  );

  res.status(200).json(user);
}

// ADD SKILL
export async function addSkill(req, res) {
  const user = await service.addSkill(
    req.user.id,
    req.body?.skill
  );

  res.status(201).json(user);
}

// DELETE SKILL
export async function deleteSkill(req, res) {
  const user = await service.deleteSkill(
    req.user.id,
    req.body?.skill
  );

  res.status(200).json(user);
}