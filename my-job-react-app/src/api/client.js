import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!rawBaseUrl) {
  console.warn(
    '[api] VITE_API_BASE_URL is not set. Add it to .env (local) or Vercel Environment Variables (deploy).',
  );
}

export const API_BASE_URL = String(rawBaseUrl || '').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function apiUrl(path = '') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
