import type { User } from "@/types/user";

export interface Connection {
  id: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

export interface Profile extends Omit<User, "email"> {
  email?: string;
  connectionsCount: number;
  connection: Connection | null;
}

export type FormValues = Record<string, string>;