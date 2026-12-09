const express = require('express');
const {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
} = require('../controllers/tripController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// anyone can read trips
router.get('/', getTrips);
router.get('/:id', getTripById);

// only admins can create, edit or delete trips
router.post('/', protect, adminOnly, createTrip);
router.put('/:id', protect, adminOnly, updateTrip);
router.delete('/:id', protect, adminOnly, deleteTrip);

module.exports = router;