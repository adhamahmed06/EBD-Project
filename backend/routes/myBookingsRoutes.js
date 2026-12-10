const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getMyBookings,
  updateBooking,
  cancelBooking,
  getAllBookings,
  confirmBooking,
} = require('../controllers/myBookingsController');

// Use case 4: change or cancel a booking
router.get('/mine', protect, getMyBookings);
router.put('/:id', protect, updateBooking);
router.patch('/:id/cancel', protect, cancelBooking);

// Admins: see every booking and confirm pending ones
router.get('/', protect, adminOnly, getAllBookings);
router.patch('/:id/confirm', protect, adminOnly, confirmBooking);

module.exports = router;
