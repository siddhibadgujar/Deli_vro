import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
    {
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
            required: true,
            index: true,
        },
        imageUrl: {
            type: String,
            required: true,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        }, // Owner ID
        type: {
            type: String,
            enum: ["restaurant", "food"],
            default: "restaurant",
        },
    },
    { timestamps: true }
);

export default mongoose.model("Photo", photoSchema);
