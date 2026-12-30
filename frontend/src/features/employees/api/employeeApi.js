import apiClient from '../../../services/apiClient.js';

export async function getActiveSkills() {
  const response = await apiClient.get('/skills');
  return response.data;
}

export async function getCountries() {
  const response = await apiClient.get('/countries');
  return response.data;
}

export async function getCitiesByCountry(countryId) {
  const response = await apiClient.get(`/countries/${countryId}/cities`);
  return response.data;
}

export async function searchEmployees({
  name = '',
  mobile = '',
  page = 0,
  size = 10,
  sortBy = 'id',
  sortDir = 'desc',
} = {}) {
  const params = { page, size, sortBy, sortDir };
  if (name.trim()) {
    params.name = name.trim();
  }
  if (mobile.trim()) {
    params.mobile = mobile.trim();
  }
  const response = await apiClient.get('/employees', { params });
  return response.data;
}

export async function searchDeletedEmployees({
  name = '',
  mobile = '',
  page = 0,
  size = 10,
  sortBy = 'deletedAt',
  sortDir = 'desc',
} = {}) {
  const params = { page, size, sortBy, sortDir };
  if (name.trim()) {
    params.name = name.trim();
  }
  if (mobile.trim()) {
    params.mobile = mobile.trim();
  }
  const response = await apiClient.get('/employees/deleted', { params });
  return response.data;
}

export async function getEmployeeById(id) {
  const response = await apiClient.get(`/employees/${id}`);
  return response.data;
}

export async function createEmployee(payload) {
  const response = await apiClient.post('/employees', payload);
  return response.data;
}

export async function updateEmployee(id, payload) {
  const response = await apiClient.put(`/employees/${id}`, payload);
  return response.data;
}

export async function softDeleteEmployee(id) {
  await apiClient.delete(`/employees/${id}`);
}

export async function restoreEmployee(id) {
  const response = await apiClient.patch(`/employees/${id}/restore`);
  return response.data;
}
