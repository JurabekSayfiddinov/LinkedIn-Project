import { api } from "@/lib/api";
import type {
  ConnectionWithUser,
  PublicUser,
} from "@/types/network";

export const networkApi = {
  async getConnections() {
    const { data } =
      await api.get<ConnectionWithUser[]>("/connections");

    return data;
  },

  async getRequests() {
    const { data } =
      await api.get<ConnectionWithUser[]>("/connections/requests");

    return data;
  },
  async getSentRequests() {
  const { data } = await api.get<ConnectionWithUser[]>(
    "/connections/sent"
  );

  return data;
},

  async getSuggestions() {
    const { data } =
      await api.get<PublicUser[]>("/users/suggestions");

    return data;
  },

  async sendRequest(userId: string) {
    const { data } = await api.post(`/connections/${userId}`);
    return data;
  },

  async acceptRequest(id: string) {
    const { data } = await api.put(`/connections/${id}/accept`);
    return data;
  },

  async declineRequest(id: string) {
    const { data } = await api.put(`/connections/${id}/decline`);
    return data;
  },

  async removeConnection(id: string) {
    const { data } = await api.delete(`/connections/${id}`);
    return data;
  },
};