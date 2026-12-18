import { create } from "zustand";
import { api } from "@/lib/api";

import type {
  User,
  LoginData,
  RegisterData,
  AuthResponse,
} from "@/types/user";

interface AuthStore {
  user: User | null;
  initialized: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  fetchMe: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  initialized: false,

  login: async (data) => {
    const res = await api.post<AuthResponse>(
      "/auth/login",
      data
    );

    localStorage.setItem("token", res.data.token);

    set({
      user: res.data.user,
      initialized: true,
    });
  },

  register: async (data) => {
    const res = await api.post<AuthResponse>(
      "/auth/register",
      data
    );

    localStorage.setItem("token", res.data.token);

    set({
      user: res.data.user,
      initialized: true,
    });
  },

  fetchMe: async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        set({ user: null });
        return;
      }

      const res = await api.get<{ user: User }>(
        "/auth/me"
      );

      set({ user: res.data.user });
    } catch {
      localStorage.removeItem("token");
      set({ user: null });
    } finally {
      set({ initialized: true });
    }
  },

  logout: () => {
    localStorage.removeItem("token");

    set({
      user: null,
      initialized: true,
    });
  },
}));