
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import multer from "multer";
import Claim from "../models/Claim.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error("Only JPG, PNG, and WebP images are allowed."));
        }
    }
});

const validId = id => mongoose.isObjectIdOrHexString(id);
const objectId = id => new mongoose.Types.ObjectId(id);

const users = () => mongoose.connection.collection("users");
const reports = () => mongoose.connection.collection("itemreports");

// Verify the logged-in user
router.use(async (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Authentication required" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        const userId = decoded.sub || decoded.userId ||
            decoded.id || decoded._id;

        if (!validId(userId)) {
            return res.status(401).json({ message: "Invalid user ID" });
        }

        req.user = await users().findOne(
            { _id: objectId(userId) },
            { projection: { role: 1 } }
        );

        if (!req.user) {
            return res.status(401).json({ message: "User not found" });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
});

// Only department representatives can manage claims
function requireDepartment(req, res, next) {
    if (req.user.role !== "department") {
        return res.status(403).json({
            message: "Department access required"
        });
    }

    next();
}

// Submit an ownership claim with an optional photo
router.post("/", (req, res, next) => {
    upload.single("proofImage")(req, res, error => {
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
        const { itemReport, proofDescription } = req.body || {};

        if (
            !validId(itemReport) ||
            typeof proofDescription !== "string" ||
            !proofDescription.trim()
        ) {
            return res.status(400).json({
                message: "Item report and proof are required"
            });
        }

        const item = await reports().findOne({
            _id: objectId(itemReport)
        });

        if (!item || item.reportType !== "found" ||
            item.status === "recovered") {
            return res.status(400).json({
                message: "Item is not available for claiming"
            });
        }

        const proofImage = req.file
            ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
            : "";

        const claim = await Claim.create({
            itemReport,
            claimant: req.user._id,
            proofDescription: proofDescription.trim(),
            proofImage,
            status: "pending"
        });

        res.status(201).json(claim);
    } catch (error) {
        next(error);
    }
});

// Retrieve the current user's claims
router.get("/mine", async (req, res, next) => {
    try {
        const claims = await Claim.find({
            claimant: req.user._id
        }).sort({ createdAt: -1 }).lean();

        const items = await reports().find({
            _id: { $in: claims.map(claim => claim.itemReport) }
        }).toArray();

        const result = claims.map(claim => ({
            ...claim,
            itemStatus: items.find(item =>
                String(item._id) === String(claim.itemReport)
            )?.status
        }));

        res.json(result);
    } catch (error) {
        next(error);
    }
});

// All logged-in users can view all ownership claims
router.get("/review", async (req, res, next) => {
    try {
        const claims = await Claim.find()
            .sort({ createdAt: -1 })
            .lean();

        const items = await reports().find({
            _id: { $in: claims.map(claim => claim.itemReport) }
        }).toArray();

        const result = claims.map(claim => ({
            ...claim,
            itemStatus: items.find(item =>
                String(item._id) === String(claim.itemReport)
            )?.status
        }));

        res.json(result);
    } catch (error) {
        next(error);
    }
});

// Approve or reject a claim - department only
router.patch("/:id/review", requireDepartment, async (req, res, next) => {
    try {
        const { status } = req.body || {};

        if (!validId(req.params.id) ||
            !["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid claim or status"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({ message: "Claim not found" });
        }

        const item = await reports().findOne({
            _id: claim.itemReport,
            user: req.user._id
        });

        if (!item) {
            return res.status(403).json({
                message: "You cannot review this claim"
            });
        }

        if (item.status === "recovered") {
            return res.status(409).json({
                message: "Item already recovered"
            });
        }

        await Claim.init();

        const updated = await Claim.findOneAndUpdate(
            { _id: claim._id, status: "pending" },
            {
                status,
                departmentRepresentative: req.user._id
            },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(409).json({
                message: "Claim has already been reviewed"
            });
        }

        res.json({
            ...updated.toObject(),
            itemStatus: item.status
        });
    } catch (error) {
        next(error);
    }
});

// Mark an item as recovered - department only
router.patch("/:id/recover", requireDepartment, async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid claim ID"
            });
        }

        const claim = await Claim.findOne({
            _id: req.params.id,
            status: "approved",
            departmentRepresentative: req.user._id
        });

        if (!claim) {
            return res.status(404).json({
                message: "Approved claim not found"
            });
        }

        const result = await reports().updateOne(
            {
                _id: claim.itemReport,
                user: req.user._id
            },
            { $set: { status: "recovered" } }
        );

        if (!result.matchedCount) {
            return res.status(404).json({
                message: "Item report not found"
            });
        }

        res.json({
            message: "Item successfully recovered",
            status: "recovered"
        });
    } catch (error) {
        next(error);
    }
});

// Handle API errors
router.use((error, req, res, next) => {
    if (error.code === 11000) {
        return res.status(409).json({
            message: "Another claim has already been approved for this item"
        });
    }

    console.error(error.message);

    res.status(500).json({
        message: "Unable to process claim"
    });
});

export default router;
