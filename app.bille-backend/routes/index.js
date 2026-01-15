const express = require("express");
const authenticateToken = require("../middlewares/auth");

const authRoutes = require("./auth.routes");
const apiRoutes = require("./api.routes");

const router = express.Router();

// Public routes
router.use("/auth", authRoutes);

// Protected routes
router.use("/api", authenticateToken, apiRoutes);

module.exports = router;
