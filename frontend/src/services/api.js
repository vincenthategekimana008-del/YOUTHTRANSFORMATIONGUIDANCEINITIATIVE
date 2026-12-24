import axios from 'axios';
import { getApiBase } from './apiConfig';

// The base is resolved on every request so a runtime override (or a corrected
// deployment env var) takes effect without reloading the module.
export const api = axios.create({
  baseURL: getApiBase(),
  // Render's free tier can take ~50s to wake up from a cold start.
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

// Keep the base in sync and attach JWT if present.
api.interceptors.request.use((config) => {
  config.baseURL = getApiBase();
  const token = localStorage.getItem('ytgi_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Public endpoints
export const getPublicSocialMedia = () => api.get('/social-media').then((r) => r.data);
export const getHealth = () => api.get('/health').then((r) => r.data);
