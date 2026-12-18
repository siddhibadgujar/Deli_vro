import express from "express";
import { addAddress, getAddresses } from "../controllers/userController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/address", protect, addAddress);
router.get("/address", protect, getAddresses);

export default router;
