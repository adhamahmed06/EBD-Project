// One helper for every call to the back end.
// It adds the login token (if there is one) and throws an Error with the server's message.
const API = 'http://localhost:3000/api';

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

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export function getUser() {
  const saved = localStorage.getItem('user');
  return saved ? JSON.parse(saved) : null;
}