const express = require('express');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// every wishlist route needs a logged-in user, so all use protect
router.get('/', protect, getWishlist);
router.post('/:tripId', protect, addToWishlist);
router.delete('/:tripId', protect, removeFromWishlist);

module.exports = router;
