const User = require('../models/User');
const Trip = require('../models/Trip');

// GET /api/wishlist  (the logged-in user's saved trips)
const getWishlist = async (req, res) => {
  try {
    // populate swaps each saved trip id for the full trip document
    const user = await User.findById(req.user._id).populate('savedTrips');
    res.status(200).json(user.savedTrips);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/wishlist/:tripId  (save a trip)
const addToWishlist = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    // $addToSet adds the id only if it is not already in the list (no duplicates)
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { savedTrips: trip._id } },
      { new: true }
    ).populate('savedTrips');

    res.status(200).json(user.savedTrips);
  } catch (err) {
    // a badly formed id (CastError) is the user's mistake, so 400
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid trip id' });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/wishlist/:tripId  (remove a saved trip)
const removeFromWishlist = async (req, res) => {
  try {
    // $pull removes every copy of this id from the list
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedTrips: req.params.tripId } },
      { new: true }
    ).populate('savedTrips');

    res.status(200).json(user.savedTrips);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid trip id' });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
