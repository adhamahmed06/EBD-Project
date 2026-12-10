import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { cap } from '../format';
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

  return (
    <div className="ll-page">
      <Link to="/trips">← Back to Trips</Link>

      {loading && <p className="ll-empty">Loading trip...</p>}
      {error && <p className="ll-error">{error}</p>}

      {/* Confirmation */}
      {booking && (
        <div className="ll-card ll-card-nile" style={{ marginTop: 16 }}>
          <h3>Booking Received</h3>
          <p>
            Status: <span className={`ll-status ll-status-${booking.status}`}>{booking.status}</span>
          </p>
          <p>Trip: {booking.trip.title}</p>
          <p>Tier: {cap(booking.tier)}</p>
          <p>Travelers: {booking.travelers}</p>
          <p>Departure region: {booking.departureRegion}</p>
          <p>Preferred month: {booking.preferredMonth}</p>
          <div className="ll-actions">
            <Link to="/bookings" className="ll-btn ll-btn-primary">My Bookings</Link>
            <Link to="/trips" className="ll-btn">Book Another Trip</Link>
          </div>
        </div>
      )}

      {/* Use case 5 (Hady): after booking, the traveler can review the trip right away */}
      {booking && trip && <ReviewSection tripId={trip._id} bookingId={booking._id} />}

      {/* Trip details and form */}
      {!booking && trip && (
        <div>
          <h2>{trip.title}</h2>
          <p>{trip.summary}</p>
          <div className="ll-tags">
            <span className="ll-tag ll-tag-gold">{trip.durationDays} Days</span>
            {trip.departureRegions.map((r) => (
              <span key={r} className="ll-tag">From {r}</span>
            ))}
          </div>

          <h4>Itinerary</h4>
          <ul className="ll-itinerary">
            {trip.itinerary.map((item) => (
              <li key={item.day}>
                <strong>Day {item.day}: {item.title}.</strong> {item.description}
              </li>
            ))}
          </ul>

          {/* Use case 5 (Hady): reviews for this trip */}
          <ReviewSection tripId={trip._id} />

          <div className="ll-card ll-card-nile">
            <h3>Your Booking</h3>

            <label className="ll-label">Tier</label>
            <select className="ll-field" value={tier} onChange={(e) => setTier(e.target.value)}>
              <option value="">Choose a Tier</option>
              {trip.tiers.map((t) => (
                <option key={t} value={t}>{cap(t)}</option>
              ))}
            </select>

            <label className="ll-label">Number of Travelers (1 to 12)</label>
            <input
              className="ll-field"
              type="number"
              min="1"
              max="12"
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
            />

            <label className="ll-label">Departure Region</label>
            <select
              className="ll-field"
              value={departureRegion}
              onChange={(e) => setDepartureRegion(e.target.value)}
            >
              <option value="">Choose a Region</option>
              {trip.departureRegions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <label className="ll-label">Preferred Month</label>
            <select
              className="ll-field"
              value={preferredMonth}
              onChange={(e) => setPreferredMonth(e.target.value)}
            >
              <option value="">Choose a Month</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            {!trip.active && (
              <p className="ll-error" style={{ marginTop: 12 }}>
                This trip is not available for booking right now.
              </p>
            )}

            <div className="ll-actions">
              <button
                className="ll-btn ll-btn-gold"
                onClick={confirmBooking}
                disabled={submitting || !trip.active}
              >
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookTrip;
