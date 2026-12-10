import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { cap } from '../format';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Use case 4: change or cancel a booking
function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // the booking being edited (null = none) and its form values
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ tier: '', travelers: 1, preferredMonth: '' });
  const [saving, setSaving] = useState(false);

  // load my bookings when the page opens
  useEffect(() => {
    api('/bookings/mine')
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // swap one booking in the list for the updated one the API sent back
  const replaceBooking = (updated) =>
    setBookings((list) => list.map((b) => (b._id === updated._id ? updated : b)));

  const startEdit = (booking) => {
    setError('');
    setEditingId(booking._id);
    setForm({
      tier: booking.tier,
      travelers: booking.travelers,
      preferredMonth: booking.preferredMonth,
    });
  };

  const saveEdit = async () => {
    setError('');
    setSaving(true);
    try {
      const updated = await api('/bookings/' + editingId, 'PUT', {
        ...form,
        travelers: Number(form.travelers),
      });
      replaceBooking(updated);
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const cancelBooking = async (booking) => {
    if (!window.confirm(`Cancel your booking for ${booking.trip?.title}?`)) return;
    setError('');
    try {
      const updated = await api(`/bookings/${booking._id}/cancel`, 'PATCH');
      replaceBooking(updated);
      if (editingId === booking._id) setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="ll-page">
      <h2>My Bookings</h2>

      {loading && <p className="ll-empty">Loading bookings...</p>}
      {error && <p className="ll-error">{error}</p>}
      {!loading && bookings.length === 0 && (
        <p className="ll-empty">
          You have no bookings yet. <Link to="/trips">Book a Trip</Link>
        </p>
      )}

      {bookings.map((booking) => {
        const cancelled = booking.status === 'cancelled';
        const editing = editingId === booking._id;
        // the trip may have been deleted by an admin
        const tiers = booking.trip?.tiers?.length ? booking.trip.tiers : ['standard', 'deluxe', 'luxury'];

        return (
          <div key={booking._id} className={`ll-card${cancelled ? ' ll-faded' : ''}`}>
            <h3>
              {booking.trip ? (
                <Link to={`/trips/${booking.trip._id}`}>{booking.trip.title}</Link>
              ) : (
                'Trip no longer available'
              )}
            </h3>
            <p>
              <span className={`ll-status ll-status-${booking.status}`}>{booking.status}</span>
            </p>

            {!editing && (
              <>
                <div className="ll-tags">
                  <span className="ll-tag ll-tag-gold">{cap(booking.tier)}</span>
                  <span className="ll-tag">
                    {booking.travelers} {booking.travelers === 1 ? 'Traveler' : 'Travelers'}
                  </span>
                  <span className="ll-tag">From {booking.departureRegion}</span>
                  <span className="ll-tag">{booking.preferredMonth}</span>
                </div>

                {!cancelled && (
                  <div className="ll-actions">
                    <button className="ll-btn ll-btn-primary" onClick={() => startEdit(booking)}>
                      Change Booking
                    </button>
                    <button className="ll-btn ll-btn-danger" onClick={() => cancelBooking(booking)}>
                      Cancel Booking
                    </button>
                  </div>
                )}
              </>
            )}

            {editing && (
              <div>
                <label className="ll-label">Tier</label>
                <select
                  className="ll-field"
                  value={form.tier}
                  onChange={(e) => setForm({ ...form, tier: e.target.value })}
                >
                  {tiers.map((t) => (
                    <option key={t} value={t}>{cap(t)}</option>
                  ))}
                </select>

                <label className="ll-label">Number of Travelers (1 to 12)</label>
                <input
                  className="ll-field"
                  type="number"
                  min="1"
                  max="12"
                  value={form.travelers}
                  onChange={(e) => setForm({ ...form, travelers: e.target.value })}
                />

                <label className="ll-label">Preferred Month</label>
                <select
                  className="ll-field"
                  value={form.preferredMonth}
                  onChange={(e) => setForm({ ...form, preferredMonth: e.target.value })}
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <p className="ll-meta">Departure Region: {booking.departureRegion}</p>
                {booking.status === 'confirmed' && (
                  <p className="ll-meta">Changing a confirmed booking sends it back to pending.</p>
                )}

                <div className="ll-actions">
                  <button className="ll-btn ll-btn-primary" onClick={saveEdit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button className="ll-btn" onClick={() => setEditingId(null)} disabled={saving}>
                    Back
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MyBookings;
