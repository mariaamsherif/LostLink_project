
import express from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import User from "../models/User.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Search registered users by name
router.get("/search", async (req, res) => {
    try {
        const query = req.query.name?.trim();

        if (!query || query.length < 2) {
            return res.status(400).json({
                message: "Enter at least 2 characters to search."
            });
        }

        const users = await User.find({
            _id: { $ne: req.user.id },
            name: { $regex: query, $options: "i" }
        })
            .select("_id name")
            .limit(10);

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: "Failed to search users.",
            error: error.message
        });
    }
});

// Send a message in an existing match or direct conversation
router.post("/", async (req, res) => {
    try {
        const { receiver, match, content } = req.body;
        const sender = req.user.id;

        if (
            !mongoose.isValidObjectId(receiver) ||
            !content?.trim()
        ) {
            return res.status(400).json({
                message: "A valid receiver and message content are required."
            });
        }

        if (String(receiver) === String(sender)) {
            return res.status(400).json({
                message: "You cannot message yourself."
            });
        }

        if (match && !mongoose.isValidObjectId(match)) {
            return res.status(400).json({
                message: "Invalid match ID."
            });
        }

        const participants = [String(sender), String(receiver)].sort();

        const message = await Message.create({
            sender,
            receiver,
            match: match || null,
            conversationKey: match
                ? null
                : `direct:${participants.join(":")}`,
            content: content.trim()
        });

        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({
            message: "Failed to send message.",
            error: error.message
        });
    }
});

// Get conversations for the logged-in user
router.get("/conversations", async (req, res) => {
    try {
        const userObjectId = new mongoose.Types.ObjectId(req.user.id);

        const conversations = await Message.aggregate([
            {
                $match: {
                    $or: [
                        { sender: userObjectId },
                        { receiver: userObjectId }
                    ]
                }
            },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: {
                        match: "$match",
                        conversationKey: "$conversationKey"
                    },
                    lastMessage: { $first: "$content" },
                    lastMessageDate: { $first: "$createdAt" },
                    lastSender: { $first: "$sender" },
                    lastReceiver: { $first: "$receiver" }
                }
            },
            {
                $project: {
                    _id: {
                        $cond: [
                            { $ne: ["$_id.match", null] },
                            { $toString: "$_id.match" },
                            "$_id.conversationKey"
                        ]
                    },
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
            { $sort: { lastMessageDate: -1 } }
        ]);

        res.status(200).json(conversations);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve conversations.",
            error: error.message
        });
    }
});

// Get messages for a match or direct conversation
router.get("/:conversationId", async (req, res) => {
    try {
        const { conversationId } = req.params;

        let conversationFilter;

        if (conversationId.startsWith("direct:")) {
            conversationFilter = {
                conversationKey: conversationId
            };
        } else {
            if (!mongoose.isValidObjectId(conversationId)) {
                return res.status(400).json({
                    message: "Invalid conversation ID."
                });
            }

            conversationFilter = {
                match: conversationId
            };
        }

        const messages = await Message.find({
            ...conversationFilter,
            $or: [
                { sender: req.user.id },
                { receiver: req.user.id }
            ]
        }).sort({ createdAt: 1 });

        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve messages.",
            error: error.message
        });
    }
});

export default router;
