import { api } from "@/lib/api";
import type { PublicUser } from "@/types/network";

export async function searchUsers(
  query: string,
  signal?: AbortSignal
) {
  const { data } = await api.get<PublicUser[]>(
    "/api/users/search",
    {
      params: { q: query },
      signal,
    }
  );

  return data;
}