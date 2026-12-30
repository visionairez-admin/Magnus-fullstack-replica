import apiClient from '../../../services/apiClient.js';

export async function login({ email, password, rememberMe, loginType = 'USER' }) {
  const response = await apiClient.post('/auth/login', {
    email,
    password,
    rememberMe,
    loginType,
  });
  return response.data;
}

export async function logout() {
  await apiClient.post('/auth/logout');
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}

export async function forgotPassword({ email }) {
  const response = await apiClient.post('/auth/forgot-password', { email });
  return response.data;
}

