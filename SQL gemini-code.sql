-- 1. Users & Auth Table
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name_bn TEXT NOT NULL,
    role TEXT CHECK(role IN ('ADMIN', 'USER')) NOT NULL DEFAULT 'USER',
    designation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Report Meta (Header Info for Pages 1-10)
CREATE TABLE report_metadata (
    id TEXT PRIMARY KEY,
    month_year TEXT NOT NULL, -- e.g. "2026-08"
    union_name TEXT NOT NULL,
    upazila_name TEXT NOT NULL,
    district_name TEXT NOT NULL,
    fwa_name TEXT NOT NULL,
    fwa_code TEXT,
    status TEXT CHECK(status IN ('DRAFT', 'SUBMITTED', 'APPROVED')) DEFAULT 'DRAFT',
    created_by TEXT REFERENCES users(id),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(month_year, union_name, fwa_code)
);

-- 3. Monthly Units Data (Storing Unit-wise 1 to 10 Rows Data)
CREATE TABLE report_unit_details (
    id TEXT PRIMARY KEY,
    report_id TEXT REFERENCES report_metadata(id) ON DELETE CASCADE,
    unit_number INTEGER NOT NULL CHECK(unit_number BETWEEN 1 AND 10),
    data_json TEXT NOT NULL, -- Stores Row 1 to Row 207 fields as JSON for flexibility
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Calculated Totals (For Fast Query, Search & Export)
CREATE TABLE report_totals (
    report_id TEXT PRIMARY KEY REFERENCES report_metadata(id) ON DELETE CASCADE,
    total_eligible_couples INTEGER DEFAULT 0,
    car_percentage REAL DEFAULT 0.0, -- পদ্ধতি গ্রহণকারী হার (CAR) %
    total_acceptors INTEGER DEFAULT 0,
    data_totals_json TEXT NOT NULL -- Column Wise Sums
);

-- 5. Stock & Logistics (Pages 8, 9, 10 Logistical Movements)
CREATE TABLE stock_logistics (
    id TEXT PRIMARY KEY,
    report_id TEXT REFERENCES report_metadata(id) ON DELETE CASCADE,
    item_code TEXT NOT NULL, -- e.g., 'PILL', 'CONDOM', 'INJECTABLE', 'IUD', 'IMPLANT'
    previous_stock INTEGER DEFAULT 0,
    received_qty INTEGER DEFAULT 0,
    total_stock INTEGER DEFAULT 0, -- (previous + received)
    distributed_qty INTEGER DEFAULT 0,
    remaining_stock INTEGER DEFAULT 0, -- (total - distributed)
    stock_out_reason_code TEXT -- 'ক', 'খ', 'গ', 'ঘ'
);

-- 6. Audit Trail / System Log
CREATE TABLE system_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    action TEXT NOT NULL,
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);