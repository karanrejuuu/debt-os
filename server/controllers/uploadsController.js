const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
const pool = require("../db");
const parseCsvBuffer = require("../utils/csvParser");
const parseExcelBuffer = require("../utils/excelParser");
const { mapRow } = require("../utils/columnMapper");

const normalizeName = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const normalizeText = (value) => {
  if (value === null || value === undefined) return null;
  const normalized = String(value).trim();
  return normalized || null;
};

const teamNameFromTl = (tlName) => {
  const normalized = normalizeText(tlName);
  if (!normalized) return null;
  return /\bteam$/i.test(normalized) ? normalized : `${normalized} Team`;
};

const slugify = (value) =>
  String(value || "user")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "") || "user";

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
  const sourceFeName = normalizeText(mapped.fe_name);
  const sourceTlName = normalizeText(mapped.tl_name);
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
      }),
      tagging_180plus: normalizeText(mapped.tagging_180plus),
      fe_name: sourceFeName,
      tl_name: sourceTlName
    },
    warnings: rowWarnings
  };
};

const buildTeamLookups = (teams) => {
  const byName = new Map();
  teams.forEach((team) => {
    const normalizedName = normalizeName(team.name);
    byName.set(normalizedName, team);
    byName.set(normalizeName(team.name.replace(/\s+team$/i, "")), team);
  });
  return byName;
};

const makeAutoEmail = ({ name, companyId, existingEmails }) => {
  const base = `${slugify(name)}.${companyId}.executive@auto.debtos.local`;
  if (!existingEmails.has(base)) {
    existingEmails.add(base);
    return base;
  }

  let suffix = 2;
  while (existingEmails.has(`${slugify(name)}.${companyId}.executive.${suffix}@auto.debtos.local`)) {
    suffix += 1;
  }

  const email = `${slugify(name)}.${companyId}.executive.${suffix}@auto.debtos.local`;
  existingEmails.add(email);
  return email;
};

const getOrCreateTeam = async ({ connection, companyId, tlName, teamsByName, createdTeams }) => {
  const normalizedTl = normalizeText(tlName);
  if (!normalizedTl) return null;

  const derivedTeamName = teamNameFromTl(normalizedTl);
  const existingTeam = teamsByName.get(normalizeName(derivedTeamName)) || teamsByName.get(normalizeName(normalizedTl));
  if (existingTeam) return existingTeam;

  const [result] = await connection.query(
    "INSERT INTO teams (name, company_id, tl_user_id) VALUES (?, ?, NULL)",
    [derivedTeamName, companyId]
  );

  const team = { id: result.insertId, name: derivedTeamName, company_id: Number(companyId), tl_user_id: null };
  teamsByName.set(normalizeName(team.name), team);
  teamsByName.set(normalizeName(normalizedTl), team);
  createdTeams.add(team.name);
  return team;
};

const ensureExecutiveUser = async ({
  connection,
  companyId,
  feName,
  teamId,
  execLookup,
  existingEmails,
  defaultPasswordHash,
  createdExecutives
}) => {
  const normalizedFe = normalizeText(feName);
  if (!normalizedFe) return null;

  const lookupKey = normalizeName(normalizedFe);
  const existing = execLookup.get(lookupKey);
  if (existing) {
    if (teamId && existing.team_id !== teamId) {
      await connection.query("UPDATE users SET team_id = ? WHERE id = ?", [teamId, existing.id]);
      existing.team_id = teamId;
    }
    return existing;
  }

  const email = makeAutoEmail({ name: normalizedFe, companyId, existingEmails });
  const [result] = await connection.query(
    "INSERT INTO users (company_id, team_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?, 'executive')",
    [companyId, teamId || null, normalizedFe, email, defaultPasswordHash]
  );

  const user = {
    id: result.insertId,
    name: normalizedFe,
    company_id: Number(companyId),
    team_id: teamId || null,
    email
  };
  execLookup.set(lookupKey, user);
  createdExecutives.add(normalizedFe);
  return user;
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
  let connection;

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

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [savedMappings] = await connection.query(
      "SELECT internal_field, csv_column_name, is_ignored FROM column_mappings WHERE company_id = ?",
      [company_id]
    );
    const mapObj = Object.fromEntries(savedMappings.map((mapping) => [mapping.internal_field, mapping]));
    const headers = Object.keys(rows[0] || {});

    const [execRows] = await connection.query(
      "SELECT id, name, team_id, company_id, email FROM users WHERE role = 'executive' AND company_id = ?",
      [company_id]
    );
    const execLookup = new Map(execRows.map((executive) => [normalizeName(executive.name), executive]));

    const [teamRows] = await connection.query(
      "SELECT id, name, company_id, tl_user_id FROM teams WHERE company_id = ?",
      [company_id]
    );
    const teamsByName = buildTeamLookups(teamRows);

    const [emailRows] = await connection.query("SELECT email FROM users");
    const existingEmails = new Set(emailRows.map((row) => String(row.email || "").toLowerCase()).filter(Boolean));
    const defaultPasswordHash = await bcrypt.hash("ChangeMe@123", 10);

    const [uploadResult] = await connection.query(
      "INSERT INTO uploads (company_id, uploaded_by, original_filename, stored_filename) VALUES (?, ?, ?, ?)",
      [company_id, req.user.id, req.file.originalname, req.file.filename || `${Date.now()}-${req.file.originalname}`]
    );

    const warnings = [];
    const createdExecutives = new Set();
    const createdTeams = new Set();
    let inserted = 0;

    for (const [index, rawRow] of rows.entries()) {
      const normalizedRow = normalizeMappedRow(mapRow(rawRow, headers, mapObj));
      const mapped = normalizedRow.mapped;
      warnings.push(...normalizedRow.warnings.map((warning) => `Row ${index + 1}: ${warning}`));

      const team = await getOrCreateTeam({
        connection,
        companyId: company_id,
        tlName: mapped.tl_name,
        teamsByName,
        createdTeams
      });

      const executive = await ensureExecutiveUser({
        connection,
        companyId: company_id,
        feName: mapped.fe_name,
        teamId: team?.id || null,
        execLookup,
        existingEmails,
        defaultPasswordHash,
        createdExecutives
      });

      const caseTeamId = team?.id || executive?.team_id || null;

      await connection.query(
        `INSERT INTO cases (
          upload_id, company_id, team_id, customer_name, phone, loan_account_number, amount_due, principal_outstanding,
          allocation_date, cycle_date, month_open_bkt, bom, installment, installment_overdue_amount, tagging_180plus, assigned_to,
          source_fe_name, source_tl_name
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uploadResult.insertId,
          company_id,
          caseTeamId,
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
          executive?.id || null,
          mapped.fe_name || null,
          mapped.tl_name || null
        ]
      );
      inserted += 1;
    }

    await connection.commit();

    res.json({
      inserted,
      warnings,
      unmatched_executives: [],
      created_executives: [...createdExecutives],
      created_teams: [...createdTeams]
    });
  } catch (err) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error("[uploadCases] Rollback failed:", rollbackErr.message);
      }
    }

    console.error("[uploadCases] Error:", err.message);
    console.error(err.stack);
    res.status(500).json({ message: `Upload failed: ${err.message}` });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { uploadCases, listUploads };
