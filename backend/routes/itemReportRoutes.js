
import express from "express";
import {
    createItemReport,
    getMyReports,
     getFoundItems,
    updateItemReport,
    deleteItemReport
} from "../controllers/itemReportController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit an item report (login required)
router.post("/", protect, createItemReport);

// Use Case 3: Manage item reports (login required)
// "/mine" must come before "/:id" so it is not read as an id
router.get("/found", getFoundItems);
router.get("/mine", protect, getMyReports);
router.put("/:id", protect, updateItemReport);
router.delete("/:id", protect, deleteItemReport);

export default router;
