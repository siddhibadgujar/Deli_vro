
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Restaurant from "../models/Restaurant.js";
import Review from "../models/Review.js";
import cloudinary from "../config/cloudinary.js";

// @desc    Get all categories for logged-in owner's restaurant
// @route   GET /api/menu/categories
// @access  Private (Owner)
export const getCategories = async (req, res) => {
    try {
        const restaurant = await Restaurant.findOne({ owner: req.user._id });

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const categories = await Category.find({ restaurant: restaurant._id }).sort({ order: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a category
// @route   POST /api/menu/category
// @access  Private (Owner)
export const createCategory = async (req, res) => {
    try {
        const { name } = req.body;
        const restaurant = await Restaurant.findOne({ owner: req.user._id });

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const categoryExists = await Category.findOne({ restaurant: restaurant._id, name });
        if (categoryExists) {
            return res.status(400).json({ message: "Category with this name already exists" });
        }

        const category = await Category.create({
            restaurant: restaurant._id,
            name,
        });

        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update category
// @route   PATCH /api/menu/category/:id
// @access  Private (Owner)
export const updateCategory = async (req, res) => {
    try {
        const { name } = req.body;
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        // Verify ownership
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || category.restaurant.toString() !== restaurant._id.toString()) {
            return res.status(401).json({ message: "Not authorized to edit this category" });
        }

        category.name = name || category.name;
        const updatedCategory = await category.save();

        res.json(updatedCategory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete category
// @route   DELETE /api/menu/category/:id
// @access  Private (Owner)
export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        // Verify ownership
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || category.restaurant.toString() !== restaurant._id.toString()) {
            return res.status(401).json({ message: "Not authorized to delete this category" });
        }

        // Check if category has products
        const productsCount = await Product.countDocuments({ category: req.params.id });
        if (productsCount > 0) {
            return res.status(400).json({
                message: `Cannot delete category. It contains ${productsCount} product(s). Please delete the products first.`
            });
        }

        await category.deleteOne();
        res.json({ message: "Category removed" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all products for logged-in owner's restaurant
// @route   GET /api/menu/products
// @access  Private (Owner)
export const getProducts = async (req, res) => {
    try {
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const products = await Product.find({ restaurant: restaurant._id });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get full menu public
// @route   GET /api/menu/full/:restaurantId
// @access  Public
export const getFullMenu = async (req, res) => {
    try {
        const { restaurantId } = req.params;

        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        // Parallel fetch for speed
        const [categories, products, reviews] = await Promise.all([
            Category.find({ restaurant: restaurantId }).sort({ order: 1 }),
            Product.find({ restaurant: restaurantId }).sort({ category: 1 }), // sort effectively groups them
            Review.find({ restaurant: restaurantId }).populate('user', 'name').sort('-createdAt')
        ]);

        res.json({
            restaurant,
            categories,
            products,
            reviews
        });

    } catch (error) {
        console.error("GET FULL MENU ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a product
// @route   POST /api/menu/product
// @access  Private (Owner)
export const createProduct = async (req, res) => {
    try {
        const { category, name, description, price, isVeg, isAvailable } = req.body;

        // Manual Cloudinary Upload
        let imageUrl = "";
        if (req.file) {
            const b64 = Buffer.from(req.file.buffer).toString("base64");
            let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
            const uploadRes = await cloudinary.uploader.upload(dataURI, {
                folder: "delivro/products",
            });
            imageUrl = uploadRes.secure_url;
        }

        const restaurant = await Restaurant.findOne({ owner: req.user._id });

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const product = await Product.create({
            restaurant: restaurant._id,
            category,
            name,
            description,
            price,
            isVeg: isVeg === 'true' || isVeg === true,
            isAvailable: isAvailable === 'true' || isAvailable === true,
            image: imageUrl,
        });

        res.status(201).json(product);
    } catch (error) {
        console.error("CREATE PRODUCT ERROR", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update product
// @route   PATCH /api/menu/product/:id
// @access  Private (Owner)
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Verify ownership
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || product.restaurant.toString() !== restaurant._id.toString()) {
            return res.status(401).json({ message: "Not authorized to edit this product" });
        }

        // Handle Image Update
        if (req.file) {
            const b64 = Buffer.from(req.file.buffer).toString("base64");
            let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
            const uploadRes = await cloudinary.uploader.upload(dataURI, {
                folder: "delivro/products",
            });
            req.body.image = uploadRes.secure_url;
        }

        // Parse boolean fields manually if sent as strings (FormData)
        if (req.body.isVeg !== undefined) {
            req.body.isVeg = req.body.isVeg === 'true' || req.body.isVeg === true;
        }
        if (req.body.isAvailable !== undefined) {
            req.body.isAvailable = req.body.isAvailable === 'true' || req.body.isAvailable === true;
        }

        // Update fields
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        res.json(updatedProduct);

    } catch (error) {
        console.error("UPDATE PRODUCT ERROR", error);
        res.status(500).json({ message: error.message });
    }
}

// @desc    Delete product
// @route   DELETE /api/menu/product/:id
// @access  Private (Owner)
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Verify ownership
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || product.restaurant.toString() !== restaurant._id.toString()) {
            return res.status(401).json({ message: "Not authorized to delete this product" });
        }

        await product.deleteOne();
        res.json({ message: "Product removed" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
