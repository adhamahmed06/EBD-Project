import { useState } from 'react';
import { api } from '../api';

function Login({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const data = await api('/auth/login', 'POST', {
        email,
        password
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (onSuccess) onSuccess();

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="ll-card">
      <h2>Welcome back!</h2>

      <form onSubmit={handleSubmit}>
        <input
          className="ll-field"
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="ll-field"
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="ll-error">{error}</p>}

        <button type="submit" className="ll-btn ll-btn-primary">
          Login
        </button>
      </form>
    </div>
  );
}

export default Login;
