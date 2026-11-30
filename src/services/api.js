import axios from 'axios';

/**
 * Axios API Client instance
 * Configured with request & response interceptors for JWT authentication.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer token and user context headers if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('juicetech_token');
    const userStr = localStorage.getItem('juicetech_user');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        if (u.id || u._id) {
          config.headers['x-user-id'] = u.id || u._id;
        }
        if (u.email) {
          config.headers['x-user-email'] = u.email;
        }
      } catch {
        // Ignore parse error
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle global errors (e.g., token expiration)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Optional: auto-logout on expired token
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        // localStorage.removeItem('juicetech_token');
        // localStorage.removeItem('juicetech_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
