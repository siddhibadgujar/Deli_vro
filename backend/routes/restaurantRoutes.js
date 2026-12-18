import express from "express";
import {
  createRestaurant,
  getRestaurants,
  getMyRestaurant,
  updateRestaurantStatus,
  getRestaurantById,
  updateRestaurant,
} from "../controllers/restaurantController.js";

import protect, { authorizeRole } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// OWNER ROUTES
router.get("/my", protect, authorizeRole("restaurant"), getMyRestaurant);
router.patch("/my", protect, authorizeRole("restaurant"), upload.single("image"), updateRestaurant);
router.patch("/status", protect, authorizeRole("restaurant"), updateRestaurantStatus);

// PUBLIC ROUTES
router.post("/", protect, authorizeRole("restaurant"), upload.single("image"), createRestaurant);
router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);

export default router;