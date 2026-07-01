import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
});

// Add a request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
// Add a response interceptor to unwrap the data
api.interceptors.response.use(
  (response) => {
    // Our API returns { success: true, message: "...", data: {...} }
    return response.data.data ? { data: response.data.data, message: response.data.message } : response;
  },
  (error) => {
    // Our API returns { success: false, message: "...", errors: [...] }
    if (error.response && error.response.data) {
      const { message, errors } = error.response.data;
      if (errors && errors.length > 0) {
        error.message = errors.join(', ');
      } else if (message) {
        error.message = message;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
