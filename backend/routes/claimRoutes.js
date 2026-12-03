
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Claim from "../models/Claim.js";

const router = express.Router();

const validId = id => mongoose.isObjectIdOrHexString(id);
const objectId = id => new mongoose.Types.ObjectId(id);

const users = () => mongoose.connection.collection("users");
const reports = () => mongoose.connection.collection("itemreports");

// Verify the logged-in user
router.use(async (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        const userId = decoded.sub || decoded.userId ||
                       decoded.id || decoded._id;

        if (!validId(userId)) {
            return res.status(401).json({
                message: "Invalid user ID"
            });
        }

        req.user = await users().findOne(
            { _id: objectId(userId) },
            { projection: { role: 1 } }
        );

        if (!req.user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
});

// Only department representatives can review claims
function requireDepartment(req, res, next) {
    if (req.user.role !== "department") {
        return res.status(403).json({
            message: "Department access required"
        });
    }

    next();
}

// Submit an ownership claim
router.post("/", async (req, res) => {
    const { itemReport, proofDescription } = req.body || {};

    if (!validId(itemReport) ||
        typeof proofDescription !== "string" ||
        !proofDescription.trim()) {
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

    const claim = await Claim.create({
        itemReport,
        claimant: req.user._id,
        proofDescription: proofDescription.trim(),
        status: "pending"
    });

    res.status(201).json(claim);
});

// Retrieve the current user's claims
router.get("/mine", async (req, res) => {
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
});

// Retrieve claims for department review
router.get("/review", requireDepartment, async (req, res) => {
    const items = await reports().find({
        user: req.user._id
    }).toArray();

    const claims = await Claim.find({
        itemReport: { $in: items.map(item => item._id) }
    }).sort({ createdAt: -1 }).lean();

    const result = claims.map(claim => ({
        ...claim,
        itemStatus: items.find(item =>
            String(item._id) === String(claim.itemReport)
        )?.status
    }));

    res.json(result);
});

// Approve or reject a claim
router.patch("/:id/review", requireDepartment, async (req, res) => {
    const { status } = req.body || {};

    if (!validId(req.params.id) ||
        !["approved", "rejected"].includes(status)) {
        return res.status(400).json({
            message: "Invalid claim or status"
        });
    }

    const claim = await Claim.findById(req.params.id);

    if (!claim) {
        return res.status(404).json({
            message: "Claim not found"
        });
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
});

// Mark an item as recovered after returning it
router.patch("/:id/recover", requireDepartment, async (req, res) => {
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
