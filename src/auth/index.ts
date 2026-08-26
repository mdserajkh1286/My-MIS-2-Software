export { AuthError } from "./errors.ts";
export type { AuthErrorCode } from "./errors.ts";
export { hashPassword, verifyPassword } from "./password.ts";
export {
  Permission,
  assertPermission,
  canAccessUnion,
  hasPermission,
} from "./permissions.ts";
export {
  SESSION_TTL_MS,
  createSession,
  getSession,
  isSessionActive,
  requireActiveSession,
  revokeSession,
  revokeSessionsForUser,
} from "./session.ts";
export {
  changePassword,
  getAuthenticatedUser,
  login,
  logout,
} from "./login.ts";
export {
  assignUserToUnion,
  bootstrapAdmin,
  createUser,
  disableUser,
  getUserById,
  listUsers,
  requireActiveUser,
  setUserPassword,
  updateUser,
} from "./users.ts";
export { USER_STATUS } from "./types.ts";
export type {
  AuthResult,
  PublicUser,
  Session,
  UserStatus,
} from "./types.ts";
