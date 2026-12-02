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

  const inputStyle = { display: 'block', width: '100%', padding: 8, marginBottom: 12 };

  return (
    <div style={{ maxWidth: 360, margin: '40px auto' }}>
      <h2>Create your account</h2>
      <form onSubmit={handleSubmit}>
        <input style={inputStyle} placeholder="Name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <input style={inputStyle} type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <input style={inputStyle} type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ padding: '8px 16px' }}>Register</button>
      </form>
    </div>
  );
}

export default Register;