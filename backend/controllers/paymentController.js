import dotenv from "dotenv";
import Stripe from "stripe";
import Product from "../models/Product.js";

dotenv.config();

const getStripeClient = () => {
    if (!process.env.STRIPE_SECRET_KEY) {
        return null;
    }

    return new Stripe(process.env.STRIPE_SECRET_KEY);
};

// Accepts either { amount } OR { restaurantId, items: [{ product, quantity }] }
// If items are provided, the server computes the amount from trusted product prices.
export const createPaymentIntent = async (req, res) => {
    try {
        const stripe = getStripeClient();

        if (!stripe) {
            return res.status(503).json({ message: "Stripe is not configured on the server" });
        }

        const { amount, restaurantId, items, deliveryFee = 0 } = req.body;

        let finalAmount;

        if (items && Array.isArray(items) && items.length > 0) {
            // Compute total on the server using product prices
            let calculatedTotal = 0;

            if (!restaurantId) {
                return res.status(400).json({ message: "restaurantId is required when sending items" });
            }

            for (const item of items) {
                const product = await Product.findById(item.product);
                if (!product) {
                    return res.status(404).json({ message: `Product not found: ${item.product}` });
                }

                if (product.restaurant.toString() !== restaurantId) {
                    return res.status(400).json({ message: "Invalid product for this restaurant" });
                }

                const qty = Number(item.quantity) || 1;
                if (qty < 1) return res.status(400).json({ message: "Invalid quantity" });

                calculatedTotal += product.price * qty;
            }

            finalAmount = calculatedTotal + Number(deliveryFee || 0);
        } else if (typeof amount === "number") {
            finalAmount = amount;
        } else {
            return res.status(400).json({ message: "Amount or items are required" });
        }

        if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
            return res.status(400).json({ message: "Invalid payment amount" });
        }

        // Convert to smallest currency unit for INR (paise)
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(finalAmount * 100),
            currency: "inr",
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.status(200).json({
            clientSecret: paymentIntent.client_secret,
            id: paymentIntent.id,
        });
    } catch (error) {
        console.error("Stripe Error:", error);
        res.status(500).json({ message: error.message });
    }
};

export const mockPaymentSuccess = async (req, res) => {
    try {
        if (process.env.NODE_ENV === "production") {
            return res.status(403).json({ message: "Mock payment not allowed in production" });
        }
        res.status(200).json({
            success: true,
            transactionId: `mock_txn_${Date.now()}`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
