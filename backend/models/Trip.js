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
  // a trip with no tier or no region could never be booked, so at least one of each
  tiers: {
    type: [{ type: String, enum: ['standard', 'deluxe', 'luxury'] }],
    validate: { validator: (v) => v.length > 0, message: 'Choose at least one tier' },
  },
  departureRegions: {
    type: [{
      type: String,
      enum: ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West Coast'],
    }],
    validate: { validator: (v) => v.length > 0, message: 'Choose at least one departure region' },
  },
  active: { type: Boolean, default: true },
});

module.exports = mongoose.model('Trip', tripSchema);