import axios from 'axios';

// Access token lives in memory only (never localStorage). The refresh token is
// an httpOnly cookie the browser sends automatically to /auth/refresh.
let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };
export const getAccessToken = () => accessToken;

export const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// On a 401, try one silent refresh, then replay the original request.
let refreshing = null;
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if (status === 401 && !original._retried && !original.url.includes('/auth/')) {
      original._retried = true;
      try {
        refreshing = refreshing || api.post('/auth/refresh');
        const { data } = await refreshing;
        refreshing = null;
        setAccessToken(data.data.accessToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch (e) {
        refreshing = null;
        setAccessToken(null);
      }
    }
    return Promise.reject(error);
  }
);

// Unwrap the { success, data, error } envelope into data / a thrown message.
export async function apiGet(url, config) {
  const { data } = await api.get(url, config);
  return data.data;
}
export async function apiPost(url, body, config) {
  const { data } = await api.post(url, body, config);
  return data;
}
export async function apiPatch(url, body, config) {
  const { data } = await api.patch(url, body, config);
  return data;
}
export async function apiDelete(url, config) {
  const { data } = await api.delete(url, config);
  return data;
}

export function apiError(err, fallback = 'Something went wrong') {
  return err?.response?.data?.error || err?.message || fallback;
}
