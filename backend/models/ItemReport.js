
import mongoose from "mongoose";

const itemReportSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        reportType: {
            type: String,
            enum: ["lost", "found"],
            required: true
        },
        location: {
            type: String,
            required: true,
            trim: true
        },
        date: {
            type: Date,
            required: true
        },
        photo: {
            type: String,
            default: ""
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["active", "resolved", "recovered"],
            default: "active"
        }
    },
    { timestamps: true }
);

const ItemReport = mongoose.model("ItemReport", itemReportSchema);

export default ItemReport;
