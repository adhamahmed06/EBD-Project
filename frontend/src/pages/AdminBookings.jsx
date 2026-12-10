import { useState, useEffect } from 'react';
import { api } from '../api';

// Admins: every booking, with a button to confirm the pending ones
function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/bookings')
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const confirm = async (id) => {
    setError('');
    try {
      const updated = await api(`/bookings/${id}/confirm`, 'PATCH');
      setBookings((list) => list.map((b) => (b._id === id ? updated : b)));
    } catch (err) {
      setError(err.message);
    }
  };

  const box = { border: '1px solid #ccc', borderRadius: 6, padding: 16, marginBottom: 12 };
  const statusColor = { pending: '#b8860b', confirmed: 'green', cancelled: 'crimson' };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h2>All bookings</h2>

      {loading && <p>Loading bookings...</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {!loading && bookings.length === 0 && <p>No bookings yet.</p>}

      {bookings.map((b) => (
        <div key={b._id} style={box}>
          <b>{b.trip?.title || 'Deleted trip'}</b>
          {' · '}
          {b.user ? `${b.user.name} (${b.user.email})` : 'Deleted user'}
          <p style={{ margin: '8px 0' }}>
            {b.tier} · {b.travelers} {b.travelers === 1 ? 'traveler' : 'travelers'} ·{' '}
            {b.departureRegion} · {b.preferredMonth}
          </p>
          <p style={{ margin: '8px 0' }}>
            Status: <strong style={{ color: statusColor[b.status] }}>{b.status}</strong>
          </p>
          {b.status === 'pending' && <button onClick={() => confirm(b._id)}>Confirm booking</button>}
        </div>
      ))}
    </div>
  );
}

export default AdminBookings;
