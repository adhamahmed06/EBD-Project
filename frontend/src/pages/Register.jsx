import { useState } from 'react';
import { api } from '../api';

function Register({ onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/register', 'POST', { name, email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="ll-card">
      <h2>Create your account</h2>
      <form onSubmit={handleSubmit}>
        <input className="ll-field" placeholder="Name" required value={name}
          onChange={(e) => setName(e.target.value)} />
        <input className="ll-field" type="email" placeholder="Email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <input className="ll-field" type="password" placeholder="Password (at least 6 characters)"
          required minLength={6} value={password}
          onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="ll-error">{error}</p>}
        <button type="submit" className="ll-btn ll-btn-primary">Register</button>
      </form>
    </div>
  );
}

export default Register;
