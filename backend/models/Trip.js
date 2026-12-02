const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  title: { type: String, required: true },
  summary: { type: String, required: true },
  durationDays: { type: Number, default: 10 },
  itinerary: [{
    day: Number,
    title: String,
    description: String,
  }],
  tiers: [{ type: String, enum: ['standard', 'deluxe', 'luxury'] }],
  departureRegions: [{
    type: String,
    enum: ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West Coast'],
  }],
  active: { type: Boolean, default: true },
});

module.exports = mongoose.model('Trip', tripSchema);