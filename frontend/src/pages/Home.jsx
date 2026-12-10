import { Link } from 'react-router-dom';
import { getUser } from '../api';

const card = {
  display: 'block',
  border: '1px solid #ccc',
  borderRadius: 6,
  padding: 16,
  textDecoration: 'none',
  color: 'inherit',
};

function Home({ onLogout }) {
  const user = getUser();

  return (
    <div style={{ padding: 30 }}>
      <header>
        <h1>Liberty & Lotus</h1>
        <p>Welcome, {user ? user.name : 'Traveler'}!</p>
      </header>

      <h2>Your Egypt Adventure Starts Here!</h2>

      <p>
        Discover the beauty and history of Egypt with Liberty & Lotus.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 12,
          margin: '24px 0',
        }}
      >
        <Link to="/trips" style={card}>
          <b>Book a trip</b>
          <p>Browse our Egypt trips, read reviews and book your spot.</p>
        </Link>
        <Link to="/bookings" style={card}>
          <b>My bookings</b>
          <p>See your bookings, change them or cancel them.</p>
        </Link>
        <Link to="/wishlist" style={card}>
          <b>My wishlist</b>
          <p>The trips you saved with a heart.</p>
        </Link>
        {user?.role === 'admin' && (
          <>
            <Link to="/admin/trips" style={card}>
              <b>Manage trips</b>
              <p>Create, edit or delete trips.</p>
            </Link>
            <Link to="/admin/bookings" style={card}>
              <b>All bookings</b>
              <p>See every booking and confirm pending ones.</p>
            </Link>
          </>
        )}
      </div>

      <button
        onClick={onLogout}
        style={{ padding: '8px 16px' }}
      >
        Logout
      </button>
    </div>
  );
}

export default Home;
