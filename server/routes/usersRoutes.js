const express = require("express");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { listUsers, createUser, listExecutives } = require("../controllers/usersController");

const router = express.Router();

router.get("/", auth, role(["admin", "backoffice"]), listUsers);
router.post("/", auth, role(["admin"]), createUser);
router.get("/executives", auth, role(["admin", "backoffice", "tl"]), listExecutives);

module.exports = router;
