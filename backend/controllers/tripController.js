const Trip = require('../models/Trip');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');


const getTrips = async (req, res) => {
  try {
    const trips = await Trip.find();
    res.status(200).json(trips);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.status(200).json(trip);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const createTrip = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admins only' });
    }
    const trip = await Trip.create(req.body);
    res.status(201).json(trip);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const updateTrip = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admins only' });
    }
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.status(200).json(trip);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const deleteTrip = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admins only' });
    }
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    // clean up what pointed at the trip: its reviews and wishlist entries go,
    // and open bookings are cancelled (kept so travelers still see what happened)
    await Review.deleteMany({ trip: trip._id });
    await User.updateMany({ savedTrips: trip._id }, { $pull: { savedTrips: trip._id } });
    await Booking.updateMany(
      { trip: trip._id, status: { $ne: 'cancelled' } },
      { $set: { status: 'cancelled' } }
    );

    res.status(200).json({ message: 'Trip deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getTrips, getTripById, createTrip, updateTrip, deleteTrip };