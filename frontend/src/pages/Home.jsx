import { Link } from 'react-router-dom';
import { getUser } from '../api';
import Logo from '../components/Logo';

function Home() {
  const user = getUser();

  return (
    <div>
      <section className="ll-hero">
        <Logo size={96} />
        <div>
          <h1>Welcome, {user ? user.name : 'Traveler'}!</h1>
          <p className="ll-hero-tagline">From the land of liberty to the land of the lotus.</p>
          <p>
            Ten-day journeys from anywhere in America to the pyramids, the Nile and
            Alexandria. Pick a trip, choose your comfort tier and fly from your own region.
          </p>
        </div>
      </section>

      <div className="ll-feature-grid">
        <Link to="/trips" className="ll-card ll-feature">
          <b>Book a Trip</b>
          <p>Browse our Egypt trips, read reviews and book your spot.</p>
        </Link>
        <Link to="/bookings" className="ll-card ll-feature ll-card-nile">
          <b>My Bookings</b>
          <p>See your bookings, change them or cancel them.</p>
        </Link>
        <Link to="/wishlist" className="ll-card ll-feature">
          <b>My Wishlist</b>
          <p>The trips you saved with a heart.</p>
        </Link>
        {user?.role === 'admin' && (
          <>
            <Link to="/admin/trips" className="ll-card ll-feature ll-card-nile">
              <b>Manage Trips</b>
              <p>Create, edit or delete trips.</p>
            </Link>
            <Link to="/admin/bookings" className="ll-card ll-feature">
              <b>All Bookings</b>
              <p>See every booking and confirm pending ones.</p>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default Home;
