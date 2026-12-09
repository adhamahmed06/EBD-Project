import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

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

  const box = { border: '1px solid #ccc', borderRadius: 6, padding: 16, marginBottom: 12 };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h2>Book a trip</h2>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {loading && <p>Loading trips...</p>}
      {!loading && trips.length === 0 && !error && <p>No trips are available yet.</p>}

      {trips.map((trip) => (
        <div key={trip._id} style={box}>
          <h3 style={{ marginTop: 0 }}>{trip.title}</h3>
          <p>{trip.summary}</p>
          <p>{trip.durationDays} days</p>
          <Link to={`/trips/${trip._id}`}>View trip and book</Link>
        </div>
      ))}
    </div>
  );
}

export default TripList;
