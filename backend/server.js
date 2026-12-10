require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const app = express();

// Only our own front end may call the API: any port on this computer (Vite moves
// from 5173 to 5174 when 5173 is busy), plus CLIENT_URL from .env if it runs elsewhere.
// Other websites are blocked.
const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
app.use(cors({
  origin: (origin, callback) => {
    const allowed = !origin || isLocal.test(origin) || origin === process.env.CLIENT_URL;
    callback(null, allowed);
  },
}));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// --- Use case 1: registration and login ---
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// --- Use case 2: manage trips ---
const tripRoutes = require('./routes/tripRoutes');
app.use('/api/trips', tripRoutes);

// --- Use case 3: book a trip ---
const bookingRoutes = require('./routes/bookingRoutes');
app.use('/api/bookings', bookingRoutes);

// --- Use case 4: change or cancel a booking ---
const myBookingsRoutes = require('./routes/myBookingsRoutes');
app.use('/api/bookings', myBookingsRoutes);


// --- Use case 5: reviews ---
const reviewRoutes = require('./routes/reviewRoutes');
app.use('/api/reviews', reviewRoutes);



// --- Use case 6: wishlist ---
const wishlistRoutes = require('./routes/wishlistRoutes');
app.use('/api/wishlist', wishlistRoutes);


connectDB();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
