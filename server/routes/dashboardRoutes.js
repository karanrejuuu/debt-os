const express = require("express");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { summary } = require("../controllers/dashboardController");

const router = express.Router();

router.get("/summary", auth, role(["admin", "backoffice", "tl"]), summary);

module.exports = router;
