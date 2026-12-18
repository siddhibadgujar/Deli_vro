import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
            required: true,
            index: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },
                name: String,
                price: Number,
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
            },
        ],

        totalAmount: {
            type: Number,
            required: true,
        },

        deliveryAddress: {
            type: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
            flatNo: { type: String, required: true },
            landmark: { type: String },
            fullAddress: { type: String, required: true },
        },

        paymentMethod: {
            type: String,
            enum: ["COD", "Online"],
            default: "COD",
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed"],
            default: "Pending",
        },

        isPaid: {
            type: Boolean,
            default: false,
        },

        paymentIntentId: {
            type: String,
        },

        transactionId: {
            type: String,
        },

        paidAt: {
            type: Date,
        },

        status: {
            type: String,
            enum: [
                "Placed",
                "Preparing",
                "Out_for_Delivery",
                "Delivered",
                "Cancelled",
            ],
            default: "Placed",
        },
    },
    { timestamps: true }
);

export default mongoose.model("Order", orderSchema);