import axios from 'axios';

// attach token to EVERY request automatically
axios.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);


// optional but recommended → auto logout if token invalid
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      localStorage.removeItem('token');
      // window.location.href = 'auth/login';
    }
    return Promise.reject(error);
  }
);

export default axios;