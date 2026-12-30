import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const requestUrl = error.config?.url || '';
    if (status === 401 && !requestUrl.includes('/auth/')) {
      window.dispatchEvent(new CustomEvent('magnus:unauthorized'));
    }

    const data = error.response?.data;
    const normalizedError = {
      status,
      message: data?.message || error.message || 'An unexpected error occurred.',
      fieldErrors: data?.fieldErrors || {},
      raw: error,
    };
    return Promise.reject(normalizedError);
  },
);

export default apiClient;

