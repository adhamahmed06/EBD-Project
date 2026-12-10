// Adds three sample trips so the app has something to show.
// Run it once with: npm run seed  (it does nothing if trips already exist)
require('dotenv').config();
const mongoose = require('mongoose');
const Trip = require('./models/Trip');

const ALL_REGIONS = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West Coast'];

const trips = [
  {
    title: 'Pyramids and Pharaohs',
    summary: 'Ten days around Cairo and Giza: the pyramids, the Sphinx and the Egyptian Museum.',
    itinerary: [
      { day: 1, title: 'Arrive in Cairo', description: 'Transfer to the hotel and a welcome dinner.' },
      { day: 2, title: 'Giza plateau', description: 'The Great Pyramid, the Sphinx and a camel ride.' },
      { day: 3, title: 'Egyptian Museum', description: 'Treasures of Tutankhamun with a guide.' },
      { day: 4, title: 'Saqqara and Memphis', description: 'The Step Pyramid and the old capital.' },
      { day: 5, title: 'Old Cairo', description: 'Coptic Cairo and the Khan el-Khalili market.' },
    ],
    tiers: ['standard', 'deluxe', 'luxury'],
    departureRegions: ALL_REGIONS,
  },
  {
    title: 'Nile Cruise from Luxor to Aswan',
    summary: 'Sail the Nile between the temples of Luxor, Edfu, Kom Ombo and Aswan.',
    itinerary: [
      { day: 1, title: 'Arrive in Luxor', description: 'Board the ship and meet the crew.' },
      { day: 2, title: 'Valley of the Kings', description: 'Royal tombs and the Temple of Hatshepsut.' },
      { day: 3, title: 'Karnak and Luxor temples', description: 'The great temples by day and night.' },
      { day: 4, title: 'Edfu and Kom Ombo', description: 'Two temples on the way south.' },
      { day: 5, title: 'Aswan', description: 'A felucca ride and the Philae temple.' },
    ],
    tiers: ['deluxe', 'luxury'],
    departureRegions: ['Northeast', 'Southeast', 'West Coast'],
  },
  {
    title: 'Alexandria and the Mediterranean',
    summary: 'The library, the citadel and the sea: a slower trip along the northern coast.',
    itinerary: [
      { day: 1, title: 'Arrive in Alexandria', description: 'A walk along the Corniche.' },
      { day: 2, title: 'Bibliotheca Alexandrina', description: 'The modern library and its museums.' },
      { day: 3, title: 'Qaitbay Citadel', description: 'The fort built where the lighthouse stood.' },
      { day: 4, title: 'Catacombs', description: 'The Catacombs of Kom el Shoqafa.' },
    ],
    tiers: ['standard', 'deluxe'],
    departureRegions: ['Midwest', 'Southwest', 'West Coast'],
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const count = await Trip.countDocuments();
  if (count > 0) {
    console.log(`There are already ${count} trips, so nothing was added.`);
  } else {
    await Trip.insertMany(trips);
    console.log(`Added ${trips.length} sample trips.`);
  }
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
