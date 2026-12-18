import express from "express"
import { uploadPhoto, getPhotos, deletePhoto, deleteMainImage } from "../controllers/photoController.js";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/", protect, upload.single("image"), uploadPhoto);
router.get("/", protect, getPhotos);
router.delete("/main", protect, deleteMainImage);
router.delete("/:id", protect, deletePhoto);

export default router;
