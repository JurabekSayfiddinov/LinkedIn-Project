import type { User } from "@/types/user";
import type { Connection } from "@/types/profile";

export type PublicUser = Omit<User, "email">;

export interface ConnectionWithUser extends Connection {
  user: PublicUser;
}