export type UserRole = "admin" | "union_user";
export type BackupType = "manual" | "automatic" | "pre_restore";
export type ReportPageId =
  | "P1"
  | "P2"
  | "P3"
  | "P4"
  | "P5"
  | "P6"
  | "P7"
  | "P8"
  | "P9"
  | "P10";

export interface User {
  id: string;
  username: string;
  role: UserRole;
  union_id: string | null;
  status: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface Union {
  id: string;
  name: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface ReportingPeriod {
  id: string;
  union_id: string;
  year: number;
  month: number;
  previous_month: number | null;
  previous_closing: string | null;
  opening: string | null;
  closing: string | null;
  status: string;
  auto_flow: 0 | 1;
  finalized_at: string | null;
  finalized_by: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface ReportData {
  id: string;
  union_id: string;
  year: number;
  month: number;
  report_id: ReportPageId;
  cell_identifier: string;
  value: string | null;
  data_type: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  union_id: string | null;
  report_id: string | null;
  record_id: string | null;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}

export interface BackupRecord {
  id: string;
  version: string;
  backup_type: BackupType;
  file_path: string;
  integrity_checksum: string;
  created_at: string;
  created_by: string | null;
}

export interface SchemaMigration {
  version: number;
  name: string;
  applied_at: string;
}
