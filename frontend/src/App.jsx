import { useState } from 'react';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import BookTrip from './pages/BookTrip';

function App() {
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
          <div style={{ marginBottom: 16 }}>
            <button onClick={() => setPage('book')}>
              Book a Trip
            </button>
          </div>
          <Home onLogout={handleLogout} />
        </>
      )}

      {page === 'book' && (
        <BookTrip
          onBack={() => setPage('home')}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
