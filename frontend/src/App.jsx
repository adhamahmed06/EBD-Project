import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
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
    <div style={{ fontFamily: 'Arial', padding: 20 }}>
      {user && (
        <nav style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          <Link to="/">Home</Link>
          {/* each teammate adds one <Link> for their own page here */}
          <Link to="/trips">Book a trip</Link>
          <Link to="/bookings">My bookings</Link>
          <Link to="/wishlist">My wishlist</Link>
          {user.role === 'admin' && <Link to="/admin/trips">Manage trips</Link>}
          {user.role === 'admin' && <Link to="/admin/bookings">All bookings</Link>}
          <span style={{ marginLeft: 'auto' }}>
            {user.name}{' '}
            <button onClick={handleLogout}>Logout</button>
          </span>
        </nav>
      )}

      <Routes>
        <Route
          path="/login"
          element={
            <>
              <Login onSuccess={handleAuthSuccess} />
              <p style={{ textAlign: 'center' }}>
                Don't have an account? <Link to="/register">Register</Link>
              </p>
            </>
          }
        />
        <Route
          path="/register"
          element={
            <>
              <Register onSuccess={handleAuthSuccess} />
              <p style={{ textAlign: 'center' }}>
                Already have an account? <Link to="/login">Login</Link>
              </p>
            </>
          }
        />
        <Route
          path="/"
          element={<Protected user={user}><Home onLogout={handleLogout} /></Protected>}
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
    </div>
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
