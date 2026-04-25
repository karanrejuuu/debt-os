CREATE DATABASE IF NOT EXISTS debt_recovery;
USE debt_recovery;

CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NULL,
  team_id INT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'backoffice', 'tl', 'executive') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  company_id INT NOT NULL,
  tl_user_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_teams_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_teams_tl_user FOREIGN KEY (tl_user_id) REFERENCES users(id) ON DELETE SET NULL
);

ALTER TABLE users
  ADD CONSTRAINT fk_users_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS uploads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  uploaded_by INT NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_uploads_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_uploads_user FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  upload_id INT NOT NULL,
  company_id INT NOT NULL,
  team_id INT NULL,
  customer_name VARCHAR(255) NULL,
  phone VARCHAR(50) NULL,
  loan_account_number VARCHAR(150) NULL,
  amount_due DECIMAL(15,2) NULL,
  principal_outstanding DECIMAL(15,2) NULL,
  allocation_date DATE NULL,
  cycle_date DATE NULL,
  month_open_bkt VARCHAR(100) NULL,
  bom VARCHAR(100) NULL,
  installment DECIMAL(15,2) NULL,
  installment_overdue_amount DECIMAL(15,2) NULL,
  tagging_180plus VARCHAR(100) NULL,
  assigned_to INT NULL,
  source_fe_name VARCHAR(255) NULL,
  source_tl_name VARCHAR(255) NULL,
  current_status ENUM('uncontacted', 'ptp', 'rtp', 'paid', 'not_reachable', 'dispute', 'other') NOT NULL DEFAULT 'uncontacted',
  status_date DATE NULL,
  status_amount DECIMAL(15,2) NULL,
  status_notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cases_upload FOREIGN KEY (upload_id) REFERENCES uploads(id) ON DELETE CASCADE,
  CONSTRAINT fk_cases_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_cases_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL,
  CONSTRAINT fk_cases_assigned_to FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS case_status_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  case_id INT NOT NULL,
  updated_by INT NOT NULL,
  old_status ENUM('uncontacted', 'ptp', 'rtp', 'paid', 'not_reachable', 'dispute', 'other') NULL,
  new_status ENUM('uncontacted', 'ptp', 'rtp', 'paid', 'not_reachable', 'dispute', 'other') NOT NULL,
  amount DECIMAL(15,2) NULL,
  date DATE NULL,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_case_logs_case FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
  CONSTRAINT fk_case_logs_user FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS column_mappings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  internal_field VARCHAR(100) NOT NULL,
  csv_column_name VARCHAR(255) NULL,
  is_ignored TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_company_field (company_id, internal_field),
  CONSTRAINT fk_mappings_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);
