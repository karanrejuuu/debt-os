const express = require("express");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { listCases, getCaseById, assignCase, updateStatus } = require("../controllers/casesController");

const router = express.Router();

router.get("/", auth, role(["admin", "backoffice", "tl", "executive"]), listCases);
router.get("/:id", auth, role(["admin", "backoffice", "tl", "executive"]), getCaseById);
router.patch("/:id/assign", auth, role(["admin", "backoffice", "tl"]), assignCase);
router.post("/:id/status", auth, role(["admin", "backoffice", "tl", "executive"]), updateStatus);

module.exports = router;
