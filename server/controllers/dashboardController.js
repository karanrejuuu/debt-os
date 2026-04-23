const pool = require("../db");

const summary = async (req, res) => {
  const filters = [];
  const params = [];
  if (req.user.role === "tl") {
    filters.push("c.team_id = ?");
    params.push(req.user.team_id);
  } else if (req.user.role === "executive") {
    filters.push("c.assigned_to = ?");
    params.push(req.user.id);
  }
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  const [totals] = await pool.query(
    `SELECT
      COUNT(*) AS total_cases,
      COALESCE(SUM(CASE WHEN c.current_status = 'paid' THEN IFNULL(c.status_amount, 0) ELSE 0 END), 0) AS total_collected,
      COALESCE(SUM(IFNULL(c.amount_due, 0)), 0) AS pending_amount,
      SUM(CASE WHEN c.current_status = 'ptp' THEN 1 ELSE 0 END) AS ptp_count,
      SUM(CASE WHEN c.current_status = 'rtp' THEN 1 ELSE 0 END) AS rtp_count,
      SUM(CASE WHEN c.current_status = 'not_reachable' THEN 1 ELSE 0 END) AS not_reachable_count
    FROM cases c ${where}`,
    params
  );

  const [byExec] = await pool.query(
    `SELECT
      u.id,
      u.name,
      COUNT(c.id) AS assigned_cases,
      SUM(CASE WHEN c.current_status = 'paid' THEN 1 ELSE 0 END) AS paid,
      SUM(CASE WHEN c.current_status = 'ptp' THEN 1 ELSE 0 END) AS ptp,
      SUM(CASE WHEN c.current_status = 'rtp' THEN 1 ELSE 0 END) AS rtp,
      SUM(CASE WHEN c.current_status = 'not_reachable' THEN 1 ELSE 0 END) AS not_reachable
    FROM users u
    LEFT JOIN cases c ON c.assigned_to = u.id
    WHERE u.role = 'executive'
    GROUP BY u.id, u.name
    ORDER BY u.name`
  );

  res.json({ ...totals[0], executives: byExec });
};

module.exports = { summary };
