import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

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

  const box = { border: '1px solid #ccc', borderRadius: 6, padding: 16, marginBottom: 12 };
  const label = { display: 'block', marginTop: 12, marginBottom: 4, fontWeight: 'bold' };
  const field = { padding: 8, width: '100%', maxWidth: 320 };
  const statusColor = { pending: '#b8860b', confirmed: 'green', cancelled: 'crimson' };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h2>My bookings</h2>

      {loading && <p>Loading bookings...</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {!loading && bookings.length === 0 && (
        <p>
          You have no bookings yet. <Link to="/trips">Book a trip</Link>
        </p>
      )}

      {bookings.map((booking) => {
        const cancelled = booking.status === 'cancelled';
        const editing = editingId === booking._id;
        // the trip may have been deleted by an admin
        const tiers = booking.trip?.tiers?.length ? booking.trip.tiers : ['standard', 'deluxe', 'luxury'];

        return (
          <div key={booking._id} style={{ ...box, opacity: cancelled ? 0.6 : 1 }}>
            <h3 style={{ marginTop: 0 }}>{booking.trip?.title || 'Trip no longer available'}</h3>
            <p>
              Status:{' '}
              <strong style={{ color: statusColor[booking.status] }}>{booking.status}</strong>
            </p>

            {!editing && (
              <>
                <p>Tier: {booking.tier}</p>
                <p>Travelers: {booking.travelers}</p>
                <p>Departure region: {booking.departureRegion}</p>
                <p>Preferred month: {booking.preferredMonth}</p>

                {!cancelled && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => startEdit(booking)}>Change booking</button>
                    <button onClick={() => cancelBooking(booking)}>Cancel booking</button>
                  </div>
                )}
              </>
            )}

            {editing && (
              <div>
                <label style={label}>Tier</label>
                <select
                  style={field}
                  value={form.tier}
                  onChange={(e) => setForm({ ...form, tier: e.target.value })}
                >
                  {tiers.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>

                <label style={label}>Number of travelers (1 to 12)</label>
                <input
                  style={field}
                  type="number"
                  min="1"
                  max="12"
                  value={form.travelers}
                  onChange={(e) => setForm({ ...form, travelers: e.target.value })}
                />

                <label style={label}>Preferred month</label>
                <select
                  style={field}
                  value={form.preferredMonth}
                  onChange={(e) => setForm({ ...form, preferredMonth: e.target.value })}
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <p style={{ color: '#666' }}>Departure region: {booking.departureRegion}</p>

                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <button onClick={saveEdit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                  <button onClick={() => setEditingId(null)} disabled={saving}>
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
