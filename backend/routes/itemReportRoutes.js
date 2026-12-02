
import express from "express";
import { createItemReport } from "../controllers/itemReportController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit an item report (login required)
router.post("/", protect, createItemReport);

export default router;
