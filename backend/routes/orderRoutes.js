import express from "express";
import { getOrders, updateOrderStatus, createOrder, getUserOrders } from "../controllers/orderController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getOrders); // For Restaurant Owner
router.get("/user", protect, getUserOrders); // For User
router.patch("/:id/status", protect, updateOrderStatus);
router.post("/", protect, createOrder);

export default router;
