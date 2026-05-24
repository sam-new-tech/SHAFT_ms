import { api, setAuth, clearAuth } from './client.js';

export async function login(email, password) {
  const data = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuth(data.token, data.user);
  return data;
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST', body: '{}' });
  } finally {
    clearAuth();
  }
}

export async function me() {
  return api('/auth/me');
}
