import express from "express";
import { createPaymentIntent, mockPaymentSuccess } from "../controllers/paymentController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create-payment-intent", protect, createPaymentIntent);
router.post("/mock-success", protect, mockPaymentSuccess);

export default router;
