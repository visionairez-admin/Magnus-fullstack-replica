import apiClient from '../../../services/apiClient.js';

export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export async function listImages() {
  const response = await apiClient.get('/images');
  return response.data;
}

export async function uploadImage({ file, fileName }) {
  const formData = new FormData();
  formData.append('file', file);
  if (fileName && fileName.trim()) {
    formData.append('fileName', fileName.trim());
  }

  const response = await apiClient.post('/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export function resolveImageUrl(path) {
  if (!path) {
    return '';
  }
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1';
  if (/^https?:\/\//i.test(baseUrl) && path.startsWith('/')) {
    return `${new URL(baseUrl).origin}${path}`;
  }
  return path;
}

