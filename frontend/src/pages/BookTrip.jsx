import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import ReviewSection from '../components/ReviewSection';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Use case 3, second screen: one trip, the booking form, then the confirmation
function BookTrip() {
  const { id } = useParams(); // the trip id from the address /trips/:id

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  // the form fields
  const [tier, setTier] = useState('');
  const [travelers, setTravelers] = useState(1);
  const [departureRegion, setDepartureRegion] = useState('');
  const [preferredMonth, setPreferredMonth] = useState('');

  // the saved booking (not null = show the confirmation)
  const [booking, setBooking] = useState(null);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Runs when the page opens: load this one trip from the database
  useEffect(() => {
    const loadTrip = async () => {
      try {
        const data = await api('/trips/' + id);
        setTrip(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTrip();
  }, [id]);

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
        trip: trip._id,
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

  const box = { border: '1px solid #ccc', borderRadius: 6, padding: 16, marginBottom: 12 };
  const label = { display: 'block', marginTop: 12, marginBottom: 4, fontWeight: 'bold' };
  const field = { padding: 8, width: '100%', maxWidth: 320 };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <Link to="/trips">Back to trips</Link>

      {loading && <p>Loading trip...</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {/* Confirmation */}
      {booking && (
        <div style={box}>
          <h3 style={{ marginTop: 0 }}>Booking received</h3>
          <p>
            Status: <strong>{booking.status}</strong>
          </p>
          <p>Trip: {booking.trip.title}</p>
          <p>Tier: {booking.tier}</p>
          <p>Travelers: {booking.travelers}</p>
          <p>Departure region: {booking.departureRegion}</p>
          <p>Preferred month: {booking.preferredMonth}</p>
          <Link to="/trips">Book another trip</Link>
          {' · '}
          <Link to="/bookings">My bookings</Link>
        </div>
      )}

      {/* Use case 5 (Hady): after booking, the traveler can review the trip right away */}
      {booking && trip && <ReviewSection tripId={trip._id} bookingId={booking._id} />}

      {/* Trip details and form */}
      {!booking && trip && (
        <div>
          <h2>{trip.title}</h2>
          <p>{trip.summary}</p>

          <h4>Itinerary</h4>
          {trip.itinerary.map((item) => (
            <p key={item.day} style={{ margin: '4px 0' }}>
              <strong>Day {item.day}: {item.title}.</strong> {item.description}
            </p>
          ))}

          {/* Use case 5 (Hady): reviews for this trip */}
          <ReviewSection tripId={trip._id} />

          <div style={{ ...box, marginTop: 24 }}>
            <h4 style={{ marginTop: 0 }}>Your booking</h4>

            <label style={label}>Tier</label>
            <select style={field} value={tier} onChange={(e) => setTier(e.target.value)}>
              <option value="">Choose a tier</option>
              {trip.tiers.map((t) => (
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
              {trip.departureRegions.map((r) => (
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

            {!trip.active && (
              <p style={{ color: 'crimson' }}>This trip is not available for booking right now.</p>
            )}

            <div style={{ marginTop: 16 }}>
              <button onClick={confirmBooking} disabled={submitting || !trip.active}>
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
