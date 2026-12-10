// One helper for every call to the back end.
// It adds the login token (if there is one) and throws an Error with the server's message.
// Set VITE_API_URL in frontend/.env to use another server (see .env.example)
const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');

  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  // the server may send something that isn't JSON (e.g. a crash page)
  const data = await res.json().catch(() => ({}));

  // a token was sent but refused: it expired or is invalid, so log out
  if (res.status === 401 && token) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export function getUser() {
  const saved = localStorage.getItem('user');
  return saved ? JSON.parse(saved) : null;
}