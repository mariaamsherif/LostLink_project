
import mongoose from "mongoose";

const claimSchema = new mongoose.Schema({
    itemReport: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ItemReport",
        required: true
    },
    claimant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    departmentRepresentative: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    proofDescription: {
        type: String,
        required: true,
        trim: true
    },
    proofImage: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    }
}, { timestamps: true });

claimSchema.index(
    { itemReport: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "approved" }
    }
);

const Claim = mongoose.model("Claim", claimSchema);

export default Claim;
