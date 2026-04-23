const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { uploadCases, listUploads } = require("../controllers/uploadsController");

const router = express.Router();
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if ([".csv", ".xlsx", ".xls"].includes(ext)) return cb(null, true);
  return cb(new Error("Only CSV and Excel files are allowed"));
};

const upload = multer({ storage, fileFilter });

router.post("/", auth, role(["admin", "backoffice"]), upload.single("file"), uploadCases);
router.get("/", auth, role(["admin", "backoffice"]), listUploads);

module.exports = router;
