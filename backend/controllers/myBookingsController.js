const Booking = require('../models/Booking');
const Trip = require('../models/Trip');

// Use case 4: change or cancel a booking

// Finds a booking and checks it belongs to the logged-in user.
// Sends the error response itself and returns null if something is wrong.
const findOwnBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return null;
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403).json({ message: 'This is not your booking' });
    return null;
  }
  return booking;
};

const populate = (id) =>
  Booking.findById(id).populate('trip', 'title summary durationDays tiers');

// GET /api/bookings/mine  (the logged-in user's bookings, newest first)
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('trip', 'title summary durationDays tiers')
      .sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/bookings/:id  (change the tier, travelers or preferred month)
const updateBooking = async (req, res) => {
  try {
    const booking = await findOwnBooking(req, res);
    if (!booking) return;

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'A cancelled booking cannot be changed' });
    }

    const { tier, travelers, preferredMonth } = req.body;

    if (tier !== undefined) {
      const trip = await Trip.findById(booking.trip);
      if (trip && trip.tiers.length > 0 && !trip.tiers.includes(tier)) {
        return res.status(400).json({ message: 'Selected tier is not available for this trip' });
      }
      booking.tier = tier;
    }
    if (travelers !== undefined) booking.travelers = Number(travelers);
    if (preferredMonth !== undefined) booking.preferredMonth = preferredMonth;

    // a changed booking has to be confirmed again by an admin
    if (booking.status === 'confirmed' && booking.isModified()) {
      booking.status = 'pending';
    }

    await booking.save(); // runs the schema checks (tier enum, travelers 1 to 12)
    res.status(200).json(await populate(booking._id));
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/bookings/:id/cancel  (set the status to cancelled; the booking is kept)
const cancelBooking = async (req, res) => {
  try {
    const booking = await findOwnBooking(req, res);
    if (!booking) return;

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'This booking is already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();
    res.status(200).json(await populate(booking._id));
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid booking id' });
    }
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings  (admins only: every booking, newest first)
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('trip', 'title')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/bookings/:id/confirm  (admins only: pending -> confirmed)
const confirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'pending') {
      return res.status(400).json({ message: `A ${booking.status} booking cannot be confirmed` });
    }

    booking.status = 'confirmed';
    await booking.save();
    const populated = await Booking.findById(booking._id)
      .populate('trip', 'title')
      .populate('user', 'name email');
    res.status(200).json(populated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid booking id' });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getMyBookings,
  updateBooking,
  cancelBooking,
  getAllBookings,
  confirmBooking,
};
