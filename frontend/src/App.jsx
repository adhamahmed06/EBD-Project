import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import Logo from './components/Logo';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import TripList from './pages/TripList';
import BookTrip from './pages/BookTrip';
import ManageTrips from './pages/ManageTrips';
import Wishlist from './pages/Wishlist';
import MyBookings from './pages/MyBookings';
import AdminBookings from './pages/AdminBookings';
import { getUser } from './api';

// Sends anyone who isn't logged in to /login (the brief requires this)
function Protected({ user, adminOnly, children }) {
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function AppRoutes({ user, setUser }) {
  const navigate = useNavigate();

  const handleAuthSuccess = () => {
    setUser(getUser());
    navigate('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <>
      <header className="ll-header">
        <div className="ll-header-inner">
          <Link to="/" className="ll-brand">
            <Logo size={40} />
            <span id="project-name">Liberty &amp; Lotus</span>
          </Link>

          {user && (
            <nav className="ll-nav">
              <NavLink to="/" end>Home</NavLink>
              {/* each teammate adds one <NavLink> for their own page here */}
              <NavLink to="/trips">Book a Trip</NavLink>
              <NavLink to="/bookings">My Bookings</NavLink>
              <NavLink to="/wishlist">My Wishlist</NavLink>
              {user.role === 'admin' && <NavLink to="/admin/trips">Manage Trips</NavLink>}
              {user.role === 'admin' && <NavLink to="/admin/bookings">All Bookings</NavLink>}
            </nav>
          )}

          {user && (
            <div className="ll-user">
              <span>{user.name}</span>
              <button className="ll-btn ll-btn-header" onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </header>

      <main className="ll-main">
        <Routes>
          <Route
            path="/login"
            element={
              <div className="ll-auth">
                <Login onSuccess={handleAuthSuccess} />
                <p>
                  Don't have an account? <Link to="/register">Register</Link>
                </p>
              </div>
            }
          />
          <Route
            path="/register"
            element={
              <div className="ll-auth">
                <Register onSuccess={handleAuthSuccess} />
                <p>
                  Already have an account? <Link to="/login">Login</Link>
                </p>
              </div>
            }
          />
          <Route
            path="/"
            element={<Protected user={user}><Home /></Protected>}
          />
          <Route
            path="/admin/trips"
            element={<Protected user={user} adminOnly><ManageTrips /></Protected>}
          />
          <Route
            path="/admin/bookings"
            element={<Protected user={user} adminOnly><AdminBookings /></Protected>}
          />
          {/* each teammate adds their own <Route> here, e.g. /trips/:id, /bookings, /wishlist */}
          <Route path="/trips" element={<Protected user={user}><TripList /></Protected>} />
          <Route path="/trips/:id" element={<Protected user={user}><BookTrip /></Protected>} />
          <Route path="/bookings" element={<Protected user={user}><MyBookings /></Protected>} />
          <Route path="/wishlist" element={<Protected user={user}><Wishlist /></Protected>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <footer className="ll-footer">
        Liberty &amp; Lotus · from the land of liberty to the land of the lotus
      </footer>
    </>
  );
}

function App() {
  const [user, setUser] = useState(getUser());
  return (
    <BrowserRouter>
      <AppRoutes user={user} setUser={setUser} />
    </BrowserRouter>
  );
}

export default App;
