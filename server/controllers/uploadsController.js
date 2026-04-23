const fs = require("fs");
const path = require("path");
const pool = require("../db");
const parseCsvBuffer = require("../utils/csvParser");
const parseExcelBuffer = require("../utils/excelParser");
const { mapRow } = require("../utils/columnMapper");

const normalizeName = (value) => String(value || "").trim().toLowerCase();

const listUploads = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.*, c.name AS company_name, usr.name AS uploaded_by_name
     FROM uploads u
     JOIN companies c ON c.id = u.company_id
     JOIN users usr ON usr.id = u.uploaded_by
     ORDER BY u.id DESC`
  );
  res.json(rows);
};

const uploadCases = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "File is required" });
  const { company_id } = req.body;
  const ext = path.extname(req.file.originalname).toLowerCase();
  const fileBuffer = req.file.buffer || fs.readFileSync(req.file.path);
  const rows = ext === ".csv" ? parseCsvBuffer(fileBuffer) : parseExcelBuffer(fileBuffer);
  if (!rows.length) return res.status(400).json({ message: "No rows found" });

  const [savedMappings] = await pool.query(
    "SELECT internal_field, csv_column_name, is_ignored FROM column_mappings WHERE company_id = ?",
    [company_id]
  );
  const mapObj = Object.fromEntries(savedMappings.map((m) => [m.internal_field, m]));
  const headers = Object.keys(rows[0] || {});

  const [execRows] = await pool.query(
    "SELECT id, name, team_id FROM users WHERE role = 'executive' AND company_id = ?",
    [company_id]
  );
  const execLookup = Object.fromEntries(execRows.map((e) => [normalizeName(e.name), e]));

  const [uploadResult] = await pool.query(
    "INSERT INTO uploads (company_id, uploaded_by, original_filename, stored_filename) VALUES (?, ?, ?, ?)",
    [company_id, req.user.id, req.file.originalname, req.file.filename]
  );

  const unmatchedCounter = {};
  let inserted = 0;

  for (const rawRow of rows) {
    const mapped = mapRow(rawRow, headers, mapObj);
    const feName = mapped.fe_name;
    const matchedExec = execLookup[normalizeName(feName)];
    if (!matchedExec && feName) {
      unmatchedCounter[feName] = (unmatchedCounter[feName] || 0) + 1;
    }

    await pool.query(
      `INSERT INTO cases (
        upload_id, company_id, team_id, customer_name, phone, loan_account_number, amount_due, principal_outstanding,
        allocation_date, cycle_date, month_open_bkt, bom, installment, installment_overdue_amount, tagging_180plus, assigned_to
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uploadResult.insertId,
        company_id,
        matchedExec?.team_id || null,
        mapped.customer_name || null,
        mapped.phone || null,
        mapped.loan_account_number || null,
        mapped.amount_due || null,
        mapped.principal_outstanding || null,
        mapped.allocation_date || null,
        mapped.cycle_date || null,
        mapped.month_open_bkt || null,
        mapped.bom || null,
        mapped.installment || null,
        mapped.installment_overdue_amount || null,
        mapped.tagging_180plus || null,
        matchedExec?.id || null
      ]
    );
    inserted += 1;
  }

  res.json({
    inserted,
    unmatched_executives: Object.entries(unmatchedCounter).map(([fe_name, rows_affected]) => ({
      fe_name,
      rows_affected
    }))
  });
};

module.exports = { uploadCases, listUploads };
