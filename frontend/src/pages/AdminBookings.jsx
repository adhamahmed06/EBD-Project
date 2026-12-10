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

  return (
    <div className="ll-page">
      <h2>All bookings</h2>

      {loading && <p className="ll-empty">Loading bookings...</p>}
      {error && <p className="ll-error">{error}</p>}
      {!loading && bookings.length === 0 && <p className="ll-empty">No bookings yet.</p>}

      {bookings.map((b) => (
        <div key={b._id} className={`ll-card${b.status === 'cancelled' ? ' ll-faded' : ''}`}>
          <h3>{b.trip?.title || 'Deleted trip'}</h3>
          <p className="ll-meta">
            {b.user ? `${b.user.name} (${b.user.email})` : 'Deleted user'}
          </p>
          <div className="ll-tags">
            <span className="ll-tag ll-tag-gold">{b.tier}</span>
            <span className="ll-tag">
              {b.travelers} {b.travelers === 1 ? 'traveler' : 'travelers'}
            </span>
            <span className="ll-tag">from {b.departureRegion}</span>
            <span className="ll-tag">{b.preferredMonth}</span>
          </div>
          <p>
            <span className={`ll-status ll-status-${b.status}`}>{b.status}</span>
          </p>
          {b.status === 'pending' && (
            <button className="ll-btn ll-btn-primary" onClick={() => confirm(b._id)}>
              Confirm booking
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default AdminBookings;
