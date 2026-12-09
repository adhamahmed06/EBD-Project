import { useState, useEffect } from 'react';
import { api, getUser } from '../api';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Use case 3: Book a trip
// Three screens inside one component:
//   1. the list of trips
//   2. the chosen trip with the booking form
//   3. the booking confirmation
function BookTrip({ onBack, onLogout }) {
  const user = getUser();

  // data from the server
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // which trip the traveler opened (null = show the list)
  const [selectedTrip, setSelectedTrip] = useState(null);

  // the form fields
  const [tier, setTier] = useState('');
  const [travelers, setTravelers] = useState(1);
  const [departureRegion, setDepartureRegion] = useState('');
  const [preferredMonth, setPreferredMonth] = useState('');

  // the saved booking (not null = show the confirmation)
  const [booking, setBooking] = useState(null);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Runs once when the page opens: load all trips from the database
  useEffect(() => {
    const loadTrips = async () => {
      try {
        const data = await api('/trips');
        setTrips(data.filter((t) => t.active));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTrips();
  }, []);

  // Open a trip and clear the form
  const openTrip = (trip) => {
    setSelectedTrip(trip);
    setTier('');
    setTravelers(1);
    setDepartureRegion('');
    setPreferredMonth('');
    setError('');
  };

  // Send the booking to POST /api/bookings
  const confirmBooking = async () => {
    if (!tier || !departureRegion || !preferredMonth) {
      setError('Please choose a tier, a departure region and a month.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const saved = await api('/bookings', 'POST', {
        trip: selectedTrip._id,
        tier,
        travelers: Number(travelers),
        departureRegion,
        preferredMonth,
      });
      setBooking(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Go back to the trip list (used by "Book another trip")
  const backToList = () => {
    setBooking(null);
    setSelectedTrip(null);
    setError('');
  };

  const box = { border: '1px solid #ccc', borderRadius: 6, padding: 16, marginBottom: 12 };
  const label = { display: 'block', marginTop: 12, marginBottom: 4, fontWeight: 'bold' };
  const field = { padding: 8, width: '100%', maxWidth: 320 };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <button onClick={onBack}>Back to home</button>
        <button onClick={onLogout}>Logout</button>
      </div>

      <h2>Book a trip</h2>
      {user && <p>Signed in as {user.name}</p>}

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {/* SCREEN 3: confirmation */}
      {booking && (
        <div style={box}>
          <h3>Booking received</h3>
          <p>
            Status: <strong>{booking.status}</strong>
          </p>
          <p>Trip: {booking.trip.title}</p>
          <p>Tier: {booking.tier}</p>
          <p>Travelers: {booking.travelers}</p>
          <p>Departure region: {booking.departureRegion}</p>
          <p>Preferred month: {booking.preferredMonth}</p>
          <button onClick={backToList}>Book another trip</button>
        </div>
      )}

      {/* SCREEN 1: list of trips */}
      {!booking && !selectedTrip && (
        <div>
          {loading && <p>Loading trips...</p>}
          {!loading && trips.length === 0 && !error && (
            <p>No trips are available yet.</p>
          )}
          {trips.map((trip) => (
            <div key={trip._id} style={box}>
              <h3 style={{ marginTop: 0 }}>{trip.title}</h3>
              <p>{trip.summary}</p>
              <p>{trip.durationDays} days</p>
              <button onClick={() => openTrip(trip)}>View trip</button>
            </div>
          ))}
        </div>
      )}

      {/* SCREEN 2: trip details + booking form */}
      {!booking && selectedTrip && (
        <div>
          <button onClick={backToList}>Back to trips</button>

          <h3>{selectedTrip.title}</h3>
          <p>{selectedTrip.summary}</p>

          <h4>Itinerary</h4>
          {selectedTrip.itinerary.map((item) => (
            <p key={item.day} style={{ margin: '4px 0' }}>
              <strong>Day {item.day}: {item.title}.</strong> {item.description}
            </p>
          ))}

          {/* PLACE FOR HADY'S ReviewSection (added later, see chat) */}

          <div style={{ ...box, marginTop: 24 }}>
            <h4 style={{ marginTop: 0 }}>Your booking</h4>

            <label style={label}>Tier</label>
            <select style={field} value={tier} onChange={(e) => setTier(e.target.value)}>
              <option value="">Choose a tier</option>
              {selectedTrip.tiers.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <label style={label}>Number of travelers (1 to 12)</label>
            <input
              style={field}
              type="number"
              min="1"
              max="12"
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
            />

            <label style={label}>Departure region</label>
            <select
              style={field}
              value={departureRegion}
              onChange={(e) => setDepartureRegion(e.target.value)}
            >
              <option value="">Choose a region</option>
              {selectedTrip.departureRegions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <label style={label}>Preferred month</label>
            <select
              style={field}
              value={preferredMonth}
              onChange={(e) => setPreferredMonth(e.target.value)}
            >
              <option value="">Choose a month</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <div style={{ marginTop: 16 }}>
              <button onClick={confirmBooking} disabled={submitting}>
                {submitting ? 'Booking...' : 'Confirm booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookTrip;
