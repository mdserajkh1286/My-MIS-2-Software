CREATE INDEX idx_users_union_id ON users (union_id);
CREATE INDEX idx_users_role ON users (role);

CREATE INDEX idx_reporting_periods_union ON reporting_periods (union_id);
CREATE INDEX idx_reporting_periods_year_month ON reporting_periods (year, month);
CREATE INDEX idx_reporting_periods_status ON reporting_periods (status);

CREATE INDEX idx_report_data_lookup ON report_data (union_id, year, month, report_id);
CREATE INDEX idx_report_data_cell ON report_data (report_id, cell_identifier);

CREATE INDEX idx_audit_log_user_id ON audit_log (user_id);
CREATE INDEX idx_audit_log_union_id ON audit_log (union_id);
CREATE INDEX idx_audit_log_created_at ON audit_log (created_at);
CREATE INDEX idx_audit_log_action ON audit_log (action);

CREATE INDEX idx_backups_created_at ON backups (created_at);
CREATE INDEX idx_backups_backup_type ON backups (backup_type);
