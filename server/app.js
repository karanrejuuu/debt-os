const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const usersRoutes = require("./routes/usersRoutes");
const uploadsRoutes = require("./routes/uploadsRoutes");
const mappingsRoutes = require("./routes/mappingsRoutes");
const casesRoutes = require("./routes/casesRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const pool = require("./db");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const ensureSchema = async () => {
  try {
    await pool.query("ALTER TABLE cases MODIFY COLUMN bom VARCHAR(100) NULL");
  } catch (err) {
    console.error("[schema] Failed to ensure BOM column type:", err.message);
  }

  try {
    await pool.query("ALTER TABLE cases ADD COLUMN source_fe_name VARCHAR(255) NULL");
  } catch (err) {
    if (err.code !== "ER_DUP_FIELDNAME") {
      console.error("[schema] Failed to ensure source_fe_name column:", err.message);
    }
  }

  try {
    await pool.query("ALTER TABLE cases ADD COLUMN source_tl_name VARCHAR(255) NULL");
  } catch (err) {
    if (err.code !== "ER_DUP_FIELDNAME") {
      console.error("[schema] Failed to ensure source_tl_name column:", err.message);
    }
  }
};

ensureSchema();

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/uploads", uploadsRoutes);
app.use("/api/mappings", mappingsRoutes);
app.use("/api/cases", casesRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((err, _req, res, _next) => {
  res.status(500).json({ message: err.message || "Internal server error" });
});

module.exports = app;
