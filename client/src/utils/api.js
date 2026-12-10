import axios from 'axios';
import API_BASE_URL from '../config/api';

export const TOKEN_KEY = 'playground_token';

/** For public endpoints (menu, placing an order). */
export const publicApi = axios.create({ baseURL: API_BASE_URL });

/**
 * For protected endpoints. Attaches the mock token to every request.
 * In the real app this interceptor attaches a Firebase ID token instead.
 */
export const protectedApi = axios.create({ baseURL: API_BASE_URL });

protectedApi.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

/** Pulls a readable message out of an axios error. */
export function errorMessage(err, fallback = 'Something went wrong') {
    const data = err?.response?.data;
    if (data?.errors) return data.errors.join(', ');
    return data?.error || fallback;
}
