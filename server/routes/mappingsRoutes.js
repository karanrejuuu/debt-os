const express = require("express");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { getMappings, saveMappings } = require("../controllers/mappingsController");

const router = express.Router();

router.get("/:company_id", auth, role(["admin", "backoffice"]), getMappings);
router.post("/", auth, role(["admin", "backoffice"]), saveMappings);

module.exports = router;
