
import ItemReport from "../models/ItemReport.js";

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
