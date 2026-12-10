const Booking = require('../models/Booking');
const Trip = require('../models/Trip');

// Create a new booking for the logged-in user
const createBooking = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { tripId, trip, tier, travelers, departureRegion, preferredMonth } = req.body;
    const targetTripId = tripId || trip;

    if (!targetTripId || !tier || !departureRegion || !preferredMonth) {
      return res.status(400).json({
        message: 'Trip, tier, departure region, and preferred month are required',
      });
    }

    const foundTrip = await Trip.findById(targetTripId);
    if (!foundTrip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (foundTrip.active === false) {
      return res.status(400).json({ message: 'This trip is not available for booking' });
    }

    if (foundTrip.tiers && foundTrip.tiers.length > 0 && !foundTrip.tiers.includes(tier)) {
      return res.status(400).json({ message: 'Selected tier is not available for this trip' });
    }

    if (
      foundTrip.departureRegions &&
      foundTrip.departureRegions.length > 0 &&
      !foundTrip.departureRegions.includes(departureRegion)
    ) {
      return res.status(400).json({
        message: 'Selected departure region is not available for this trip',
      });
    }

    const booking = await Booking.create({
      user: userId,
      trip: foundTrip._id,
      tier,
      travelers: travelers !== undefined ? Number(travelers) : 1,
      departureRegion,
      preferredMonth,
      status: 'pending',
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('trip', 'title summary durationDays')
      .populate('user', 'name email');

    return res.status(201).json(populatedBooking);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Failed to create booking' });
  }
};

module.exports = {
  createBooking,
};
