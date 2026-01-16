import { Router } from "express";
import authenticateToken from "../middlewares/auth.js";

import authRoutes from "./auth.route.js";
import apiRoutes from "./api.route.js";

const router = Router();

// Public routes
router.use("/auth", authRoutes);

// Protected routes
router.use("/api", authenticateToken, apiRoutes);

export default router;
