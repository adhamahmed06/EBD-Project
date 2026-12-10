const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getMyBookings,
  updateBooking,
  cancelBooking,
} = require('../controllers/myBookingsController');

// Use case 4: change or cancel a booking
router.get('/mine', protect, getMyBookings);
router.put('/:id', protect, updateBooking);
router.patch('/:id/cancel', protect, cancelBooking);

module.exports = router;
