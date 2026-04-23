const pool = require("../db");

const listCases = async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 25);
  const offset = (page - 1) * limit;
  const filters = [];
  const params = [];

  if (req.user.role === "tl") {
    filters.push("c.team_id = ?");
    params.push(req.user.team_id);
  } else if (req.user.role === "executive") {
    filters.push("c.assigned_to = ?");
    params.push(req.user.id);
  }

  const q = req.query;
  if (q.company_id) { filters.push("c.company_id = ?"); params.push(q.company_id); }
  if (q.team_id) { filters.push("c.team_id = ?"); params.push(q.team_id); }
  if (q.status) { filters.push("c.current_status = ?"); params.push(q.status); }
  if (q.assigned_to) { filters.push("c.assigned_to = ?"); params.push(q.assigned_to); }
  if (q.search) {
    filters.push("(c.customer_name LIKE ? OR c.loan_account_number LIKE ?)");
    params.push(`%${q.search}%`, `%${q.search}%`);
  }
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  const [rows] = await pool.query(
    `SELECT c.*, u.name AS assigned_executive_name
     FROM cases c
     LEFT JOIN users u ON u.id = c.assigned_to
     ${where}
     ORDER BY c.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM cases c ${where}`, params);
  res.json({ data: rows, page, limit, total: countRows[0].total });
};

const getCaseById = async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query("SELECT * FROM cases WHERE id = ?", [id]);
  if (!rows.length) return res.status(404).json({ message: "Case not found" });
  const c = rows[0];
  if (req.user.role === "tl" && c.team_id !== req.user.team_id) return res.status(403).json({ message: "Forbidden" });
  if (req.user.role === "executive" && c.assigned_to !== req.user.id) return res.status(403).json({ message: "Forbidden" });

  const [logs] = await pool.query(
    "SELECT l.*, u.name AS updated_by_name FROM case_status_logs l JOIN users u ON u.id = l.updated_by WHERE case_id = ? ORDER BY l.id DESC",
    [id]
  );
  res.json({ case: c, logs });
};

const assignCase = async (req, res) => {
  const { id } = req.params;
  const { assigned_to } = req.body;
  const [execRows] = await pool.query("SELECT id, team_id FROM users WHERE id = ? AND role = 'executive'", [assigned_to]);
  if (!execRows.length) return res.status(400).json({ message: "Invalid executive" });
  const executive = execRows[0];
  await pool.query("UPDATE cases SET assigned_to = ?, team_id = ? WHERE id = ?", [executive.id, executive.team_id, id]);
  res.json({ message: "Case assigned" });
};

const updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status, date, amount, notes } = req.body;
  const needsDateAmount = ["ptp", "paid"].includes(status);
  if (needsDateAmount && (!date || amount === undefined || amount === null || amount === "")) {
    return res.status(400).json({ message: "Date and amount are required for PTP/Paid" });
  }
  if (!needsDateAmount && !notes) {
    return res.status(400).json({ message: "Notes are required for this status" });
  }

  const [rows] = await pool.query("SELECT * FROM cases WHERE id = ?", [id]);
  if (!rows.length) return res.status(404).json({ message: "Case not found" });
  const current = rows[0];
  if (req.user.role === "executive" && current.assigned_to !== req.user.id) return res.status(403).json({ message: "Forbidden" });

  await pool.query(
    "INSERT INTO case_status_logs (case_id, updated_by, old_status, new_status, amount, date, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, req.user.id, current.current_status, status, amount || null, date || null, notes || null]
  );
  await pool.query(
    "UPDATE cases SET current_status = ?, status_date = ?, status_amount = ?, status_notes = ? WHERE id = ?",
    [status, date || null, amount || null, notes || null, id]
  );

  res.json({ message: "Status updated" });
};

module.exports = { listCases, getCaseById, assignCase, updateStatus };
