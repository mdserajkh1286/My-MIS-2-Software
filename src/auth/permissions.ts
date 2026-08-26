import { AuthError } from "./errors.ts";
import type { PublicUser, UserRole } from "./types.ts";

export const Permission = {
  ManageUnions: "manage_unions",
  ManageUsers: "manage_users",
  ManagePermissions: "manage_permissions",
  OpenMonth: "open_month",
  FinalizeMonth: "finalize_month",
  ReopenMonth: "reopen_month",
  Backup: "backup",
  Restore: "restore",
  ViewActivityHistory: "view_activity_history",
  SelectAssignedUnion: "select_assigned_union",
  SelectMonthYear: "select_month_year",
  EnterData: "enter_data",
  SaveData: "save_data",
  EditOpenMonthData: "edit_open_month_data",
  SearchPermittedData: "search_permitted_data",
  Print: "print",
  ExportPdf: "export_pdf",
  AccessAnyUnion: "access_any_union",
  ChangeFormulas: "change_formulas",
  ChangeReportLayout: "change_report_layout",
  ManageSystemSettings: "manage_system_settings",
  ModifyProtectedTemplates: "modify_protected_templates",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

const UNION_USER_PERMISSIONS = new Set<Permission>([
  Permission.SelectAssignedUnion,
  Permission.SelectMonthYear,
  Permission.EnterData,
  Permission.SaveData,
  Permission.EditOpenMonthData,
  Permission.SearchPermittedData,
  Permission.Print,
  Permission.ExportPdf,
]);

export function hasPermission(role: UserRole, permission: Permission): boolean {
  if (role === "admin") {
    return (
      permission !== Permission.ChangeFormulas &&
      permission !== Permission.ChangeReportLayout &&
      permission !== Permission.ModifyProtectedTemplates
    );
  }

  return UNION_USER_PERMISSIONS.has(permission);
}

export function canAccessUnion(user: PublicUser, unionId: string): boolean {
  if (user.role === "admin") {
    return true;
  }

  return user.union_id === unionId;
}

export function assertPermission(
  user: PublicUser,
  permission: Permission,
): void {
  if (!hasPermission(user.role, permission)) {
    throw new AuthError("FORBIDDEN", "Permission denied");
  }
}
