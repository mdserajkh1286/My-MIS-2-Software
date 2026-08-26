import type { UserRole } from "../db/types.ts";

export type { UserRole };

export const USER_STATUS = {
  active: "active",
  disabled: "disabled",
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export interface PublicUser {
  id: string;
  username: string;
  role: UserRole;
  union_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface Session {
  id: string;
  user_id: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
}

export interface AuthResult {
  user: PublicUser;
  session: Session;
}
