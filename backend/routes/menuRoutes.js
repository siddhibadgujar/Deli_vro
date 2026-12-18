
import express from "express";
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getFullMenu
} from "../controllers/menuController.js";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// Public Menu Access
router.get("/full/:restaurantId", getFullMenu);

// Categories
router.get("/categories", protect, getCategories);
router.post("/category", protect, createCategory);
router.patch("/category/:id", protect, updateCategory);
router.delete("/category/:id", protect, deleteCategory);

// Products
router.get("/products", protect, getProducts);
router.post("/product", protect, upload.single("image"), createProduct);
router.patch("/product/:id", protect, upload.single("image"), updateProduct);
router.delete("/product/:id", protect, deleteProduct);

export default router;
