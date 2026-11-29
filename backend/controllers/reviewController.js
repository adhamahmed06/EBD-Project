const Review = require('../models/Review');
const Booking = require('../models/Booking');

// GET /api/reviews/trip/:tripId  (anyone can read the reviews of one trip)
const getTripReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ trip: req.params.tripId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/reviews  (only a user who has a booking on that trip)
const createReview = async (req, res) => {
  try {
    const { trip, rating, comment } = req.body;

    const booked = await Booking.findOne({
      user: req.user._id,
      trip,
      status: { $ne: 'cancelled' },
    });
    if (!booked) {
      return res.status(403).json({ message: 'Book this trip before reviewing it' });
    }

    const already = await Review.findOne({ user: req.user._id, trip });
    if (already) {
      return res.status(400).json({ message: 'You already reviewed this trip' });
    }

    const review = await Review.create({ user: req.user._id, trip, rating, comment });
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/reviews/:id  (only the author)
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your review' });
    }

    const { rating, comment } = req.body;
    if (rating) review.rating = rating;
    if (comment) review.comment = comment;

    await review.save();
    res.status(200).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/reviews/:id  (the author, or an admin)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    await review.deleteOne();
    res.status(200).json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getTripReviews, createReview, updateReview, deleteReview };