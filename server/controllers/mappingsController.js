const pool = require("../db");
const { INTERNAL_FIELDS } = require("../utils/columnMapper");

const getMappings = async (req, res) => {
  const { company_id } = req.params;
  const [rows] = await pool.query(
    "SELECT id, internal_field, csv_column_name, is_ignored FROM column_mappings WHERE company_id = ?",
    [company_id]
  );

  const map = Object.fromEntries(rows.map((r) => [r.internal_field, r]));
  const full = INTERNAL_FIELDS.map((f) => map[f] || { internal_field: f, csv_column_name: "", is_ignored: 0 });
  res.json(full);
};

const saveMappings = async (req, res) => {
  const { company_id, mappings } = req.body;
  for (const row of mappings) {
    await pool.query(
      `INSERT INTO column_mappings (company_id, internal_field, csv_column_name, is_ignored)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE csv_column_name = VALUES(csv_column_name), is_ignored = VALUES(is_ignored)`,
      [company_id, row.internal_field, row.csv_column_name || null, row.is_ignored ? 1 : 0]
    );
  }
  res.json({ message: "Mappings saved" });
};

module.exports = { getMappings, saveMappings };
