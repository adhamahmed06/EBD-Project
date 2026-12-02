
import { getUser } from '../api';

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
