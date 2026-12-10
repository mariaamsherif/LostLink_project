
import express from "express";
import mongoose from "mongoose";
import Match from "../models/Match.js";
import protect from "../middleware/authMiddleware.js";
import { generatePotentialMatches } from "../controllers/matchController.js";

const router = express.Router();

const populateMatch = async (match) => {
    await match.populate([
        {
            path: "lostItem",
            populate: {
                path: "user",
                select: "name email"
            }
        },
        {
            path: "foundItem",
            populate: {
                path: "user",
                select: "name email"
            }
        },
        {
            path: "reviewedBy",
            select: "name email"
        }
    ]);

    return match;
};

// POST: Generate smart potential matches
router.post("/generate", protect, generatePotentialMatches);

// GET: Retrieve all potential matches
router.get("/", protect, async (req, res) => {
    try {
        const matches = await Match.find()
            .populate({
                path: "lostItem",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .populate({
                path: "foundItem",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .populate("reviewedBy", "name email")
            .sort({ similarityScore: -1, createdAt: -1 });

        const validMatches = matches.filter(
            match => match.lostItem && match.foundItem
        );

        return res.status(200).json(validMatches);
    } catch (error) {
        console.error("Retrieve matches error:", error);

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
        await populateMatch(match);

        return res.status(200).json({
            message: `Match ${status} successfully.`,
            match
        });

    } catch (error) {
        console.error("Update match error:", error);

        return res.status(500).json({
            message: "Failed to update match."
        });
    }
});

export default router;
