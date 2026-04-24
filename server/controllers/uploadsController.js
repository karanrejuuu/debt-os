const fs = require("fs");
const path = require("path");
const pool = require("../db");
const parseCsvBuffer = require("../utils/csvParser");
const parseExcelBuffer = require("../utils/excelParser");
const { mapRow } = require("../utils/columnMapper");

const normalizeName = (value) => String(value || "").trim().toLowerCase();
const EXCEL_EPOCH_OFFSET = 25569;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const isValidDate = (value) => value instanceof Date && !Number.isNaN(value.getTime());

const formatDateForSql = (value) => {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const excelSerialToDate = (value) => {
  if (!Number.isFinite(value)) return null;
  const millis = Math.round((value - EXCEL_EPOCH_OFFSET) * MS_PER_DAY);
  const date = new Date(millis);
  return isValidDate(date) ? date : null;
};

const parseDateValue = (value) => {
  if (value === null || value === undefined || value === "") return null;
  if (isValidDate(value)) return value;

  if (typeof value === "number") {
    return value > 999 ? excelSerialToDate(value) : null;
  }

  const normalized = String(value).trim();
  if (!normalized) return null;

  if (/^\d+(\.\d+)?$/.test(normalized)) {
    return parseDateValue(Number(normalized));
  }

  const parsed = new Date(normalized);
  return isValidDate(parsed) ? parsed : null;
};

const normalizeDateField = (value, { referenceDate, field, warnings } = {}) => {
  if (value === null || value === undefined || value === "") return null;

  const directDate = parseDateValue(value);
  if (directDate) return formatDateForSql(directDate);

  const numericValue =
    typeof value === "number"
      ? value
      : /^\d+$/.test(String(value).trim())
        ? Number(String(value).trim())
        : null;

  if (
    Number.isInteger(numericValue) &&
    numericValue >= 1 &&
    numericValue <= 31 &&
    referenceDate
  ) {
    const baseDate = parseDateValue(referenceDate);
    if (baseDate) {
      const inferredDate = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), numericValue));
      if (isValidDate(inferredDate)) {
        if (warnings && field) {
          warnings.push(`${field}: inferred date '${formatDateForSql(inferredDate)}' from '${value}'`);
        }
        return formatDateForSql(inferredDate);
      }
    }
  }

  if (warnings && field) {
    warnings.push(`${field}: ignored invalid date '${value}'`);
  }
  return null;
};

const parseDecimalValue = (value) => {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const normalized = String(value).trim();
  if (!normalized) return null;

  const cleaned = normalized
    .replace(/,/g, "")
    .replace(/\u20B9/g, "")
    .replace(/\s+/g, "");

  if (/^[+-]?\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }

  const match = cleaned.match(/^[+-]?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
};

const normalizeDecimalField = (value, { field, warnings } = {}) => {
  if (value === null || value === undefined || value === "") return null;

  const parsed = parseDecimalValue(value);
  if (parsed === null) {
    if (warnings && field) {
      warnings.push(`${field}: ignored invalid number '${value}'`);
    }
    return null;
  }

  const normalized = typeof value === "string" ? value.trim() : value;
  if (warnings && field && String(normalized) !== String(parsed)) {
    warnings.push(`${field}: normalized '${value}' to '${parsed}'`);
  }

  return parsed;
};

const normalizeMappedRow = (mapped) => {
  const rowWarnings = [];
  const allocationDate = normalizeDateField(mapped.allocation_date, {
    field: "allocation_date",
    warnings: rowWarnings
  });

  return {
    mapped: {
      ...mapped,
      amount_due: normalizeDecimalField(mapped.amount_due, { field: "amount_due", warnings: rowWarnings }),
      principal_outstanding: normalizeDecimalField(mapped.principal_outstanding, {
        field: "principal_outstanding",
        warnings: rowWarnings
      }),
      allocation_date: allocationDate,
      cycle_date: normalizeDateField(mapped.cycle_date, {
        referenceDate: allocationDate,
        field: "cycle_date",
        warnings: rowWarnings
      }),
      bom: mapped.bom === null || mapped.bom === undefined || mapped.bom === "" ? null : String(mapped.bom).trim(),
      installment: normalizeDecimalField(mapped.installment, { field: "installment", warnings: rowWarnings }),
      installment_overdue_amount: normalizeDecimalField(mapped.installment_overdue_amount, {
        field: "installment_overdue_amount",
        warnings: rowWarnings
      })
    },
    warnings: rowWarnings
  };
};

const listUploads = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.*, c.name AS company_name, usr.name AS uploaded_by_name
       FROM uploads u
       JOIN companies c ON c.id = u.company_id
       JOIN users usr ON usr.id = u.uploaded_by
       ORDER BY u.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error("[listUploads] Error:", err.message);
    res.status(500).json({ message: "Failed to load uploads" });
  }
};

const uploadCases = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "File is required" });
    const { company_id } = req.body;
    if (!company_id) return res.status(400).json({ message: "company_id is required" });

    const ext = path.extname(req.file.originalname).toLowerCase();
    const fileBuffer = req.file.buffer || fs.readFileSync(req.file.path);

    let rows;
    try {
      rows = ext === ".csv" ? parseCsvBuffer(fileBuffer) : parseExcelBuffer(fileBuffer);
    } catch (parseErr) {
      return res.status(400).json({ message: `Failed to parse file: ${parseErr.message}` });
    }

    if (!rows || !rows.length) return res.status(400).json({ message: "No rows found in file" });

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
      [company_id, req.user.id, req.file.originalname, req.file.filename || `${Date.now()}-${req.file.originalname}`]
    );

    const warnings = [];
    const unmatchedCounter = {};
    let inserted = 0;

    for (const rawRow of rows) {
      try {
        const normalizedRow = normalizeMappedRow(mapRow(rawRow, headers, mapObj));
        const mapped = normalizedRow.mapped;
        warnings.push(...normalizedRow.warnings);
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
      } catch (rowErr) {
        warnings.push(`Row skipped: ${rowErr.message}`);
      }
    }

    res.json({
      inserted,
      warnings,
      unmatched_executives: Object.entries(unmatchedCounter).map(([fe_name, rows_affected]) => ({
        fe_name,
        rows_affected
      }))
    });
  } catch (err) {
    console.error("[uploadCases] Error:", err.message);
    console.error(err.stack);
    res.status(500).json({ message: `Upload failed: ${err.message}` });
  }
};

module.exports = { uploadCases, listUploads };
