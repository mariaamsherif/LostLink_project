
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
    {
        lostItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ItemReport",
            required: true
        },
        foundItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ItemReport",
            required: true
        },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending"
        },
        similarityScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        matchingReasons: {
            type: [String],
            default: []
        },
        matchLevel: {
            type: String,
            enum: ["high", "medium", "low"],
            default: "low"
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        reviewDate: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

matchSchema.index(
    { lostItem: 1, foundItem: 1 },
    { unique: true }
);

matchSchema.index({ status: 1, createdAt: -1 });
matchSchema.index({ similarityScore: -1 });

const Match = mongoose.model("Match", matchSchema);

export default Match;
