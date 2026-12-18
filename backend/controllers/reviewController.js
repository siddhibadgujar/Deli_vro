import Review from '../models/Review.js';
import Restaurant from '../models/Restaurant.js';

export const addReview = async (req, res) => {
    try {
        const { restaurantId, rating, comment } = req.body;

        // Ensure user is not an owner trying to review their own restaurant
        if (req.user.role === 'restaurant') {
            return res.status(403).json({ message: "Restaurant owners cannot leave reviews." });
        }

        // Check if restaurant exists
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found." });
        }

        // Check if user already reviewed this restaurant
        const existingReview = await Review.findOne({
            user: req.user._id,
            restaurant: restaurantId
        });

        if (existingReview) {
            return res.status(400).json({ message: "You have already reviewed this restaurant." });
        }

        // Create new review
        const review = await Review.create({
            user: req.user._id,
            restaurant: restaurantId,
            rating: Number(rating),
            comment
        });

        // Update restaurant average rating
        const allReviews = await Review.find({ restaurant: restaurantId });
        const avgRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0) / allReviews.length;

        restaurant.rating = Number(avgRating.toFixed(1));
        await restaurant.save();

        res.status(201).json(review);
    } catch (error) {
        console.error("Error adding review:", error);
        res.status(500).json({ message: "Server error while adding review." });
    }
};

export const getReviewsByRestaurant = async (req, res) => {
    try {
        const reviews = await Review.find({ restaurant: req.params.id })
            .populate('user', 'name')
            .sort('-createdAt');

        res.json(reviews);
    } catch (error) {
        console.error("Error fetching reviews:", error);
        res.status(500).json({ message: "Server error while fetching reviews." });
    }
};
