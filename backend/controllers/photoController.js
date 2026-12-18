import Photo from "../models/Photo.js";
import Restaurant from "../models/Restaurant.js";
import cloudinary from "../config/cloudinary.js";

// @desc    Upload a photo
// @route   POST /api/photos
// @access  Private (Owner)
export const uploadPhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const type = req.body.type || "gallery"; // 'main' or 'gallery'

        // Upload to Cloudinary
        const b64 = Buffer.from(req.file.buffer).toString("base64");
        let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
        const uploadRes = await cloudinary.uploader.upload(dataURI, {
            folder: "delivro/gallery",
        });

        if (type === "main") {
            // Check limit (Max 4)
            if (restaurant.mainImages.length >= 4) {
                return res.status(400).json({ message: "Max 4 main images allowed. Delete one to add new." });
            }
            restaurant.mainImages.push(uploadRes.secure_url);
            await restaurant.save();
            return res.status(201).json({ imageUrl: uploadRes.secure_url, type: 'main' });
        } else {
            // Gallery Image (Photo Model)
            const photo = await Photo.create({
                restaurant: restaurant._id,
                uploadedBy: req.user._id,
                imageUrl: uploadRes.secure_url,
                type: "restaurant", // Keeping usage of 'restaurant' vs 'food' enum if needed, or just 'gallery'
            });
            return res.status(201).json(photo);
        }

    } catch (error) {
        console.error("UPLOAD PHOTO ERROR", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get restaurant photos
// @route   GET /api/photos
// @access  Private (Owner) or Public (via query)
export const getPhotos = async (req, res) => {
    try {
        let restaurantId;

        // If 'restaurantId' query param exists, use that (Public)
        // Else use logged in user's restaurant (Private)
        if (req.query.restaurantId) {
            restaurantId = req.query.restaurantId;
        } else if (req.user) {
            const restaurant = await Restaurant.findOne({ owner: req.user._id });
            if (restaurant) restaurantId = restaurant._id;
        }

        if (!restaurantId) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const photos = await Photo.find({ restaurant: restaurantId }).sort({ createdAt: -1 });
        res.json(photos);

    } catch (error) {
        console.error("GET PHOTOS ERROR", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete photo (Gallery)
// @route   DELETE /api/photos/:id
// @access  Private (Owner)
export const deletePhoto = async (req, res) => {
    try {
        const photo = await Photo.findById(req.params.id);
        if (!photo) {
            return res.status(404).json({ message: "Photo not found" });
        }

        // Verify ownership
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || photo.restaurant.toString() !== restaurant._id.toString()) {
            return res.status(401).json({ message: "Not authorized" });
        }

        await photo.deleteOne();
        res.json({ message: "Photo deleted" });

    } catch (error) {
        console.error("DELETE PHOTO ERROR", error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Delete Main Image
// @route   DELETE /api/photos/main
// @access  Private (Owner)
export const deleteMainImage = async (req, res) => {
    try {
        const { imageUrl } = req.body;
        const restaurant = await Restaurant.findOne({ owner: req.user._id });

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        restaurant.mainImages = restaurant.mainImages.filter(img => img !== imageUrl);
        await restaurant.save();

        res.json({ message: "Main image removed" });
    } catch (error) {
        console.error("DELETE MAIN IMAGE ERROR", error);
        res.status(500).json({ message: "Server error" });
    }
}
