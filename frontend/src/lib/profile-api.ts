import { api } from "@/lib/api";
import type { User } from "@/types/user";
import type { Profile, FormValues } from "@/types/profile";

export async function getProfile(
  id: string,
  signal?: AbortSignal
): Promise<Profile> {
  const res = await api.get(`/api/users/${id}`, { signal });
  return res.data;
}

export async function updateProfile(
  data: FormValues
): Promise<User> {
  const res = await api.put("/api/users/me", data);
  return res.data;
}

export async function addExperience(
  data: FormValues
): Promise<User> {
  const res = await api.post("/api/users/me/experience", data);
  return res.data;
}

export async function updateExperience(
  id: string,
  data: FormValues
): Promise<User> {
  const res = await api.put(
    `/api/users/me/experience/${id}`,
    data
  );

  return res.data;
}

export async function deleteExperience(
  id: string
): Promise<User> {
  const res = await api.delete(`/api/users/me/experience/${id}`);
  return res.data;
}

export async function addEducation(
  data: FormValues
): Promise<User> {
  const res = await api.post("/api/users/me/education", data);
  return res.data;
}

export async function deleteEducation(
  id: string
): Promise<User> {
  const res = await api.delete(`/api/users/me/education/${id}`);
  return res.data;
}

export async function addSkill(
  skill: string
): Promise<User> {
  const res = await api.post("/api/users/me/skills", { skill });
  return res.data;
}

export async function deleteSkill(
  skill: string
): Promise<User> {
  const res = await api.delete("/api/users/me/skills", {
    data: { skill },
  });

  return res.data;
}