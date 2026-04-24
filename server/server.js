require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT || 5000;

// Prevent server from crashing on unhandled errors
process.on("uncaughtException", (err) => {
  console.error("[FATAL] Uncaught Exception:", err.message);
  console.error(err.stack);
});

process.on("unhandledRejection", (reason) => {
  console.error("[FATAL] Unhandled Rejection:", reason);
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
