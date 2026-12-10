
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import User from "../models/User.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error("Only JPG, PNG and WebP images are allowed."));
        }
    }
});

// Verify logged-in user
const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Authentication required" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.sub || decoded.userId || decoded.id || decoded._id;

        if (!mongoose.isObjectIdOrHexString(userId)) {
            return res.status(401).json({ message: "Invalid user ID" });
        }

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

// Get current user's account
router.get("/me", authenticate, (req, res) => {
    res.json(req.user);
});

// Update name and optional username
router.patch("/me", authenticate, async (req, res) => {
    try {
        const { name, username } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({
                message: "Name is required"
            });
        }

        const normalizedUsername = username?.trim().toLowerCase();

        if (normalizedUsername) {
            const existingUser = await User.findOne({
                username: normalizedUsername,
                _id: { $ne: req.user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Username already taken"
                });
            }
        }

        const updateData = {
            name: name.trim()
        };

        if (normalizedUsername) {
            updateData.username = normalizedUsername;
        } else {
            updateData.$unset = { username: 1 };
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            normalizedUsername
                ? { $set: updateData }
                : { $set: { name: updateData.name }, $unset: { username: 1 } },
            { new: true, runValidators: true }
        ).select("-password");

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({
            message: "Could not update account"
        });
    }
});

// Upload profile picture
router.patch("/profile-picture", authenticate, (req, res, next) => {
    upload.single("profilePicture")(req, res, error => {
        if (error) {
            return res.status(400).json({
                message: error.code === "LIMIT_FILE_SIZE"
                    ? "Image must be 5 MB or smaller."
                    : error.message
            });
        }
        next();
    });
}, async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image"
            });
        }

        const profilePicture =
            `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { profilePicture },
            { new: true }
        ).select("-password");

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({
            message: "Could not upload profile picture"
        });
    }
});

// Change password
router.patch("/change-password", authenticate, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Both passwords are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters"
            });
        }

        const user = await User.findById(req.user._id);

        const correctPassword = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!correctPassword) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ message: "Password changed successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Could not change password"
        });
    }
});

// Handle upload errors
router.use((error, req, res, next) => {
    res.status(400).json({
        message: error.message || "Upload failed"
    });
});

export default router;
