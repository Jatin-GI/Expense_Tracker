const express = require("express");
const cors = require("cors");
const router = require("./routes");

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.json({
    name: "Expense Tracker API",
    status: "running",
    health: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Preferred paths
app.use("/api/v1", router);
// Compatibility if frontend is missing /api/v1 (e.g. /auth/login)
app.use("/", router);

module.exports = app;
