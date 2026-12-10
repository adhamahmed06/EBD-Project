import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { cap } from '../format';

// Use case 3, first screen: the list of trips a traveler can book
function TripList() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <div className="ll-page">
      <h2>Book a Trip</h2>

      {error && <p className="ll-error">{error}</p>}
      {loading && <p className="ll-empty">Loading trips...</p>}
      {!loading && trips.length === 0 && !error && <p className="ll-empty">No trips are available yet.</p>}

      {trips.map((trip) => (
        <div key={trip._id} className="ll-card">
          <h3>{trip.title}</h3>
          <p>{trip.summary}</p>
          <div className="ll-tags">
            <span className="ll-tag ll-tag-gold">{trip.durationDays} Days</span>
            {trip.tiers.map((t) => (
              <span key={t} className="ll-tag">{cap(t)}</span>
            ))}
          </div>
          <Link to={`/trips/${trip._id}`} className="ll-btn ll-btn-primary">View Trip and Book</Link>
        </div>
      ))}
    </div>
  );
}

export default TripList;
