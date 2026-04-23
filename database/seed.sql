USE debt_recovery;

INSERT INTO companies (id, name) VALUES
  (1, 'Bajaj Finance'),
  (2, 'Nissan Motor Finance');

-- Password for all seed users: Admin@123
-- bcrypt hash for Admin@123
INSERT INTO users (id, company_id, team_id, name, email, password_hash, role) VALUES
  (1, NULL, NULL, 'System Admin', 'admin@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'admin'),
  (2, NULL, NULL, 'Back Office User', 'backoffice@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'backoffice'),
  (3, 1, NULL, 'TL Bajaj', 'tl.bajaj@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'tl'),
  (4, 2, NULL, 'TL Nissan', 'tl.nissan@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'tl'),
  (5, 1, NULL, 'Rahul Kumar', 'rahul.kumar@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'executive'),
  (6, 1, NULL, 'Neha Sharma', 'neha.sharma@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'executive'),
  (7, 2, NULL, 'Suresh M', 'suresh.m@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'executive'),
  (8, 2, NULL, 'Priya Nair', 'priya.nair@test.com', '$2b$10$.s.uxkdeX0hHkIh.xeHtWOUEAT/pwotjONp3iv83bHqvJVPX/FPTC', 'executive');

INSERT INTO teams (id, name, company_id, tl_user_id) VALUES
  (1, 'Bajaj Alpha Team', 1, 3),
  (2, 'Nissan Delta Team', 2, 4);

UPDATE users SET team_id = 1 WHERE id IN (3, 5, 6);
UPDATE users SET team_id = 2 WHERE id IN (4, 7, 8);

INSERT INTO uploads (id, company_id, uploaded_by, original_filename, stored_filename) VALUES
  (1, 1, 2, 'bajaj_seed.csv', 'bajaj_seed.csv'),
  (2, 2, 2, 'nissan_seed.csv', 'nissan_seed.csv');

INSERT INTO cases (
  id, upload_id, company_id, team_id, customer_name, phone, loan_account_number, amount_due,
  principal_outstanding, allocation_date, cycle_date, month_open_bkt, bom, installment,
  installment_overdue_amount, tagging_180plus, assigned_to, current_status, status_date, status_amount, status_notes
) VALUES
  (1, 1, 1, 1, 'Amit Verma', '9876543210', 'BAJ001', 25000.00, 18000.00, '2026-04-01', '2026-04-05', 'BKT1', 3000.00, 2500.00, 500.00, 'No', 5, 'ptp', '2026-04-12', 2000.00, NULL),
  (2, 1, 1, 1, 'Sonia Gupta', '9876543211', 'BAJ002', 52000.00, 45000.00, '2026-04-02', '2026-04-06', 'BKT2', 4000.00, 3500.00, 500.00, 'No', 6, 'not_reachable', NULL, NULL, 'Switched off'),
  (3, 1, 1, 1, 'Ravi Kumar', '9876543212', 'BAJ003', 110000.00, 100000.00, '2026-04-03', '2026-04-07', 'BKT3', 5500.00, 5000.00, 500.00, 'Yes', 5, 'paid', '2026-04-10', 10000.00, NULL),
  (4, 1, 1, 1, 'Meena Das', '9876543213', 'BAJ004', 30000.00, 25000.00, '2026-04-03', '2026-04-08', 'BKT1', 2800.00, 2500.00, 300.00, 'No', NULL, 'uncontacted', NULL, NULL, NULL),
  (5, 1, 1, 1, 'Deepak Joshi', '9876543214', 'BAJ005', 47000.00, 42000.00, '2026-04-04', '2026-04-08', 'BKT2', 3500.00, 3200.00, 300.00, 'No', 6, 'rtp', NULL, NULL, 'Asked to call after salary date'),
  (6, 2, 2, 2, 'Nitin Rao', '9988776655', 'NIS001', 60000.00, 52000.00, '2026-04-01', '2026-04-05', 'BKT1', 4500.00, 4200.00, 300.00, 'No', 7, 'ptp', '2026-04-14', 3000.00, NULL),
  (7, 2, 2, 2, 'Farah Ali', '9988776656', 'NIS002', 80000.00, 70000.00, '2026-04-01', '2026-04-06', 'BKT3', 6000.00, 5500.00, 500.00, 'Yes', 8, 'dispute', NULL, NULL, 'Customer disputes charges'),
  (8, 2, 2, 2, 'Karan Singh', '9988776657', 'NIS003', 22000.00, 18000.00, '2026-04-02', '2026-04-06', 'BKT1', 2000.00, 1800.00, 200.00, 'No', 7, 'paid', '2026-04-11', 5000.00, NULL),
  (9, 2, 2, 2, 'Anita Paul', '9988776658', 'NIS004', 91000.00, 85000.00, '2026-04-03', '2026-04-08', 'BKT2', 6500.00, 6100.00, 400.00, 'No', NULL, 'uncontacted', NULL, NULL, NULL),
  (10, 2, 2, 2, 'Irfan Qureshi', '9988776659', 'NIS005', 120000.00, 112000.00, '2026-04-04', '2026-04-09', 'BKT4', 7000.00, 6800.00, 200.00, 'Yes', 8, 'other', NULL, NULL, 'Requested legal callback');

INSERT INTO case_status_logs (case_id, updated_by, old_status, new_status, amount, date, notes) VALUES
  (1, 5, 'uncontacted', 'ptp', 2000.00, '2026-04-12', NULL),
  (2, 6, 'uncontacted', 'not_reachable', NULL, NULL, 'Switched off'),
  (3, 5, 'uncontacted', 'paid', 10000.00, '2026-04-10', NULL),
  (5, 6, 'uncontacted', 'rtp', NULL, NULL, 'Asked to call after salary date'),
  (6, 7, 'uncontacted', 'ptp', 3000.00, '2026-04-14', NULL),
  (7, 8, 'uncontacted', 'dispute', NULL, NULL, 'Customer disputes charges'),
  (8, 7, 'uncontacted', 'paid', 5000.00, '2026-04-11', NULL),
  (10, 8, 'uncontacted', 'other', NULL, NULL, 'Requested legal callback');

INSERT INTO column_mappings (company_id, internal_field, csv_column_name, is_ignored) VALUES
  (1, 'customer_name', 'Customer Name', 0),
  (1, 'loan_account_number', 'Loan Account Number', 0),
  (1, 'amount_due', 'Amount Due', 0),
  (1, 'fe_name', 'FE Name', 0),
  (2, 'customer_name', 'Customer Name', 0),
  (2, 'loan_account_number', 'Loan Account Number', 0),
  (2, 'amount_due', 'Amount Due', 0),
  (2, 'fe_name', 'FE Name', 0);
