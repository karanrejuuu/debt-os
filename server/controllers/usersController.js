const bcrypt = require("bcrypt");
const pool = require("../db");

const listUsers = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.company_id, u.team_id, t.name AS team_name, c.name AS company_name
     FROM users u
     LEFT JOIN teams t ON t.id = u.team_id
     LEFT JOIN companies c ON c.id = u.company_id
     ORDER BY u.id DESC`
  );
  res.json(rows);
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, team_id = null, company_id = null } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password_hash, role, team_id, company_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, hash, role, team_id, company_id]
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(400).json({ message: "Unable to create user", error: error.message });
  }
};

const listExecutives = async (req, res) => {
  const { company_id } = req.query;
  const params = [];
  let sql = "SELECT id, name, company_id, team_id FROM users WHERE role = 'executive'";
  if (company_id) {
    sql += " AND company_id = ?";
    params.push(company_id);
  }
  sql += " ORDER BY name";
  const [rows] = await pool.query(sql, params);
  res.json(rows);
};

module.exports = { listUsers, createUser, listExecutives };
