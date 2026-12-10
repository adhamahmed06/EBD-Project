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

  return (
    <div className="ll-page">
      <h2>My wishlist ({saved.length})</h2>
      {error && <p className="ll-error">{error}</p>}
      {saved.length === 0 && <p className="ll-empty">No saved trips yet. Tap a heart below to save one.</p>}

      {saved.map((trip) => (
        <div key={trip._id} className="ll-card">
          <h3>
            <span className="ll-heart">♥</span>
            <Link to={`/trips/${trip._id}`}>{trip.title}</Link>
          </h3>
          <p className="ll-meta">{trip.durationDays} days</p>
          <p>{trip.summary}</p>
          <div className="ll-actions">
            <Link to={`/trips/${trip._id}`} className="ll-btn ll-btn-primary">View trip and book</Link>
            <button className="ll-btn ll-btn-danger" onClick={() => toggleHeart(trip._id)}>
              Remove from wishlist
            </button>
          </div>
        </div>
      ))}

      <h2 style={{ marginTop: 36 }}>Browse trips</h2>
      {trips
        .filter((trip) => trip.active)
        .map((trip) => (
          <div key={trip._id} className="ll-card ll-card-nile">
            <h3>
              <button
                className="ll-heart"
                onClick={() => toggleHeart(trip._id)}
                title={isSaved(trip._id) ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                {isSaved(trip._id) ? '♥' : '♡'}
              </button>
              <Link to={`/trips/${trip._id}`}>{trip.title}</Link>
            </h3>
            <p className="ll-meta">{trip.durationDays} days</p>
            <p>{trip.summary}</p>
          </div>
        ))}
    </div>
  );
}

export default Wishlist;
