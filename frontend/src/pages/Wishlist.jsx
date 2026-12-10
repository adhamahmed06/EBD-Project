import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

// Use case 6: Save trips to a wishlist
function Wishlist() {
  const [saved, setSaved] = useState([]); // trips in my wishlist
  const [trips, setTrips] = useState([]); // all trips, to browse and tap the heart
  const [error, setError] = useState('');

  // load both lists from the API when the page opens
  useEffect(() => {
    api('/wishlist').then(setSaved).catch((err) => setError(err.message));
    api('/trips').then(setTrips).catch((err) => setError(err.message));
  }, []);

  // true if this trip id is already in my wishlist
  const isSaved = (tripId) => saved.some((t) => t._id === tripId);

  // heart tap: remove if saved, save if not
  // the API answers with the updated wishlist, so we show that right away
  const toggleHeart = async (tripId) => {
    setError('');
    try {
      const method = isSaved(tripId) ? 'DELETE' : 'POST';
      const updated = await api(`/wishlist/${tripId}`, method);
      setSaved(updated);
    } catch (err) {
      setError(err.message);
    }
  };

  const cardStyle = { border: '1px solid #ddd', padding: 12, marginBottom: 10 };
  const heartStyle = { fontSize: 22, color: 'crimson', background: 'none', border: 'none', cursor: 'pointer' };

  return (
    <div style={{ maxWidth: 700, margin: '30px auto' }}>
      <h2>My wishlist ({saved.length})</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {saved.length === 0 && <p>No saved trips yet. Tap a heart below to save one.</p>}

      {saved.map((trip) => (
        <div key={trip._id} style={cardStyle}>
          <Link to={`/trips/${trip._id}`}><b>{trip.title}</b></Link> · {trip.durationDays} days
          <p>{trip.summary}</p>
          <button onClick={() => toggleHeart(trip._id)}>Remove from wishlist</button>
        </div>
      ))}

      <h2>Browse trips</h2>
      {trips
        .filter((trip) => trip.active)
        .map((trip) => (
          <div key={trip._id} style={cardStyle}>
            <button
              style={heartStyle}
              onClick={() => toggleHeart(trip._id)}
              title={isSaved(trip._id) ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              {isSaved(trip._id) ? '♥' : '♡'}
            </button>
            <Link to={`/trips/${trip._id}`}><b>{trip.title}</b></Link> · {trip.durationDays} days
            <p>{trip.summary}</p>
          </div>
        ))}
    </div>
  );
}

export default Wishlist;
