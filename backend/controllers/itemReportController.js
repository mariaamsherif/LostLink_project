
import mongoose from "mongoose";
import ItemReport from "../models/ItemReport.js";
import {
    deleteMatchesForReport,
    recalculateMatchesForReport
} from "./matchController.js";

// Submit a new item report
export const createItemReport = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            reportType,
            location,
            date,
            photo
        } = req.body;

        if (!title || !description || !category || !reportType || !location || !date) {
            return res.status(400).json({
                message: "Please complete all required fields."
            });
        }

        if (!["lost", "found"].includes(reportType)) {
            return res.status(400).json({
                message: "Report type must be lost or found."
            });
        }

        const report = await ItemReport.create({
            title,
            description,
            category,
            reportType,
            location,
            date,
            photo: photo || "",
            user: req.user.id
        });

        return res.status(201).json({
            message: "Item report submitted successfully!",
            report
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to submit item report.",
            error: error.message
        });
    }
};

// ================================================================
// Use Case 3: Manage item reports (Sama Omar)
// ================================================================

// Find a report by id and check that it belongs to the logged-in user.
// Sends the error response itself and returns null if something is wrong.
const findOwnReport = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "Invalid report ID." });
        return null;
    }

    const report = await ItemReport.findById(id);

    if (!report) {
        res.status(404).json({ message: "Report not found." });
        return null;
    }

    // report.user is an ObjectId, req.user.id is a string
    if (report.user.toString() !== req.user.id) {
        res.status(403).json({
            message: "You can only manage your own reports."
        });
        return null;
    }

    return report;
};

// GET /api/items/mine - all reports of the logged-in user
export const getMyReports = async (req, res) => {
    try {
        const reports = await ItemReport.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Reports retrieved successfully.",
            count: reports.length,
            reports
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve your reports."
        });
    }
};

// GET /api/items/found - browse all active found items
export const getFoundItems = async (req, res) => {
    try {
        const reports = await ItemReport.find({
            reportType: "found",
            status: "active"
        })
            .sort({ createdAt: -1 })
            .populate("user", "name");

        return res.status(200).json({
            message: "Found items retrieved successfully.",
            count: reports.length,
            reports
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve found items."
        });
    }
};


// PUT /api/items/:id - edit one of the user's reports
export const updateItemReport = async (req, res) => {
    try {
        const report = await findOwnReport(req, res);
        if (!report) return;

        // Only these fields may be changed.
        // user, reportType, _id, createdAt are protected and ignored.
        const allowedFields = [
            "title",
            "description",
            "category",
            "location",
            "date",
            "photo",
            "status"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No changes were sent."
            });
        }

        // Text fields must not be empty
        for (const field of ["title", "description", "category", "location"]) {
            if (updates[field] !== undefined) {
                if (typeof updates[field] !== "string" || updates[field].trim() === "") {
                    return res.status(400).json({
                        message: `${field} cannot be empty.`
                    });
                }
                updates[field] = updates[field].trim();
            }
        }

        if (updates.title && updates.title.length > 100) {
            return res.status(400).json({
                message: "Title must be 100 characters or less."
            });
        }

        // Date must be valid and not in the future
        if (updates.date !== undefined) {
            const newDate = new Date(updates.date);

            if (isNaN(newDate.getTime())) {
                return res.status(400).json({ message: "Invalid date." });
            }

            if (newDate > new Date()) {
                return res.status(400).json({
                    message: "Date cannot be in the future."
                });
            }

            updates.date = newDate;
        }

        // Photo must be an uploaded image or empty (to remove it)
        if (updates.photo !== undefined && updates.photo !== "") {
            if (
                typeof updates.photo !== "string" ||
                !updates.photo.startsWith("data:image/")
            ) {
                return res.status(400).json({
                    message: "Photo must be an image file."
                });
            }
        }

        if (
            updates.status !== undefined &&
            !["active", "resolved"].includes(updates.status)
        ) {
            return res.status(400).json({
                message: "Status must be active or resolved."
            });
        }

        // Apply the changes and save (Mongoose runs the schema validation)
        Object.assign(report, updates);
        await report.save();

        // Let Smart Matching recalculate this report's potential matches
        const newMatches = await recalculateMatchesForReport(report);

        return res.status(200).json({
            message: "Report updated successfully.",
            report,
            newMatches
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }

        return res.status(500).json({
            message: "Failed to update report."
        });
    }
};

// DELETE /api/items/:id - delete one of the user's reports
export const deleteItemReport = async (req, res) => {
    try {
        const report = await findOwnReport(req, res);
        if (!report) return;

        await report.deleteOne();

        // Remove the related potential matches as well
        const removedMatches = await deleteMatchesForReport(report._id);

        return res.status(200).json({
            message: "Report deleted successfully.",
            removedMatches
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete report."
        });
    }
};
