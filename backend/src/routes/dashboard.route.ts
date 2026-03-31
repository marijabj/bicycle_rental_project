import express from "express";
import { DashboardController } from "../controllers/dashboard.controller";

const router = express.Router();
const controller = new DashboardController();

router.get("/stats", controller.getStats);

export default router;
