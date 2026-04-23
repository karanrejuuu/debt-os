const jwt = require("jsonwebtoken");

const generateAccessToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      role: user.role,
      team_id: user.team_id,
      company_id: user.company_id
    },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

const generateRefreshToken = (user) =>
  jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

module.exports = { generateAccessToken, generateRefreshToken };
