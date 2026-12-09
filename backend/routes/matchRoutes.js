
import express from "express";
import mongoose from "mongoose";
import Match from "../models/Match.js";
import protect from "../middleware/authMiddleware.js";
import { generatePotentialMatches } from "../controllers/matchController.js";

const router = express.Router();

// POST: Generate smart potential matches
router.post("/generate", protect, generatePotentialMatches);

// GET: Retrieve all potential matches
router.get("/", protect, async (req, res) => {
    try {
        const matches = await Match.find()
            .populate("lostItem")
            .populate("foundItem")
            .populate("reviewedBy", "name email")
            .sort({ similarityScore: -1, createdAt: -1 });

        // Use Case 3: hide matches whose lost or found report was deleted
        const validMatches = matches.filter(
            match => match.lostItem && match.foundItem
        );

        return res.status(200).json(validMatches);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve matches."
        });
    }
});

// PATCH: Accept or reject a match
router.patch("/:matchId", protect, async (req, res) => {
    try {
        const { matchId } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(matchId)) {
            return res.status(400).json({
                message: "Invalid match ID."
            });
        }

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be accepted or rejected."
            });
        }

        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                message: "Match not found."
            });
        }

        if (match.status !== "pending") {
            return res.status(409).json({
                message: "This match has already been reviewed."
            });
        }

        match.status = status;
        match.reviewedBy = req.user.id;
        match.reviewDate = new Date();

        await match.save();

        await match.populate([
            { path: "lostItem" },
            { path: "foundItem" },
            { path: "reviewedBy", select: "name email" }
        ]);

        return res.status(200).json({
            message: `Match ${status} successfully.`,
            match
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update match."
        });
    }
});

export default router;
