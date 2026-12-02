
import express from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";

const router = express.Router();

// POST: Send a message
router.post("/", async (req, res) => {
    try {
        const { sender, receiver, match, content } = req.body;

        if (!sender || !receiver || !match || !content?.trim()) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const message = await Message.create({
            sender,
            receiver,
            match,
            content: content.trim()
        });

        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({
            message: "Failed to send message",
            error: error.message
        });
    }
});

// GET: Retrieve conversations for a user
router.get("/conversations/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const userObjectId = new mongoose.Types.ObjectId(userId);

        const conversations = await Message.aggregate([
            {
                $match: {
                    $or: [
                        { sender: userObjectId },
                        { receiver: userObjectId }
                    ]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $group: {
                    _id: "$match",
                    lastMessage: { $first: "$content" },
                    lastMessageDate: { $first: "$createdAt" },
                    lastSender: { $first: "$sender" },
                    lastReceiver: { $first: "$receiver" }
                }
            },
            {
                $project: {
                    _id: 1,
                    lastMessage: 1,
                    lastMessageDate: 1,
                    otherUser: {
                        $cond: [
                            { $eq: ["$lastSender", userObjectId] },
                            "$lastReceiver",
                            "$lastSender"
                        ]
                    }
                }
            },
            {
                $sort: { lastMessageDate: -1 }
            }
        ]);

        res.status(200).json(conversations);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve conversations",
            error: error.message
        });
    }
});

// GET: Retrieve messages for a specific match
router.get("/:matchId", async (req, res) => {
    try {
        const { matchId } = req.params;

        if (!mongoose.isValidObjectId(matchId)) {
            return res.status(400).json({
                message: "Invalid match ID"
            });
        }

        const messages = await Message.find({
            match: matchId
        }).sort({ createdAt: 1 });

        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve messages",
            error: error.message
        });
    }
});

export default router;
