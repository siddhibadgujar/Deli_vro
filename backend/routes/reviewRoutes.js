import express from 'express';
import { addReview, getReviewsByRestaurant } from '../controllers/reviewController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Add a review (Protected route - only logged in users)
router.post('/', protect, addReview);

// Get reviews for a specific restaurant
router.get('/restaurant/:id', getReviewsByRestaurant);

export default router;
