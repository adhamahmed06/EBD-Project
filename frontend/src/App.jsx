
import { useState } from 'react';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import ManageTrips from './pages/ManageTrips';
import { getUser } from './api';

function App() {
    const user = getUser();
  const [page, setPage] = useState(
    localStorage.getItem('token') ? 'home' : 'login'
  );

  const handleLoginSuccess = () => {
    setPage('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setPage('login');
  };

  return (
    <div style={{ fontFamily: 'Arial', padding: 20 }}>
      {page === 'login' && (
        <>
          <Login onSuccess={handleLoginSuccess} />
          <p style={{ textAlign: 'center' }}>
            Don't have an account?{' '}
            <button onClick={() => setPage('register')}>
              Register
            </button>
          </p>
        </>
      )}

      {page === 'register' && (
        <>
          <Register onSuccess={handleLoginSuccess} />
          <p style={{ textAlign: 'center' }}>
            Already have an account?{' '}
            <button onClick={() => setPage('login')}>
              Login
            </button>
          </p>
        </>
      )}

            {page === 'home' && (
        <>
          <Home onLogout={handleLogout} />
          {user && user.role === 'admin' && (
            <button onClick={() => setPage('trips')} style={{ marginLeft: 30 }}>
              Manage trips
            </button>
          )}
        </>
      )}

      {page === 'trips' && (
        <>
          <button onClick={() => setPage('home')}>← Back to home</button>
          <ManageTrips />
        </>
      )}
    </div>
  );
}

export default App;
