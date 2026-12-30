// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EmployeeEditPage from './EmployeeEditPage.jsx';
import * as employeeApi from '../api/employeeApi.js';

vi.mock('../api/employeeApi.js', () => ({
  getCountries: vi.fn(),
  getActiveSkills: vi.fn(),
  getCitiesByCountry: vi.fn(),
  getEmployeeById: vi.fn(),
  updateEmployee: vi.fn(),
}));

const MOCK_COUNTRIES = [{ id: 1, name: 'India', code: 'IN' }];
const MOCK_CITIES = [
  { id: 10, countryId: 1, name: 'Hyderabad' },
  { id: 11, countryId: 1, name: 'Bengaluru' },
];
const MOCK_SKILLS = [
  { id: 100, name: 'AWS' },
  { id: 101, name: 'DevOps' },
];

const MOCK_EMPLOYEE = {
  id: 1,
  firstName: 'Asha',
  lastName: 'Rao',
  email: 'asha@example.com',
  mobileNumber: '9876543210',
  dateOfBirth: '1996-05-10',
  gender: 'FEMALE',
  address: 'Tech Park',
  countryId: 1,
  countryName: 'India',
  cityId: 10,
  cityName: 'Hyderabad',
  otherCity: false,
  otherCityName: null,
  skills: [{ id: 100, name: 'AWS' }],
};

beforeEach(() => {
  vi.clearAllMocks();
  employeeApi.getCountries.mockResolvedValue(MOCK_COUNTRIES);
  employeeApi.getActiveSkills.mockResolvedValue(MOCK_SKILLS);
  employeeApi.getCitiesByCountry.mockResolvedValue(MOCK_CITIES);
  employeeApi.getEmployeeById.mockResolvedValue(MOCK_EMPLOYEE);
});

afterEach(() => {
  cleanup();
});

function renderEditRoute() {
  return render(
    <MemoryRouter initialEntries={['/employees/1/edit']}>
      <Routes>
        <Route path="/employees/:id/edit" element={<EmployeeEditPage />} />
        <Route path="/employees" element={<div>Employee Search Destination</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('EmployeeEditPage', () => {
  it('fetches employee details, populates fields, and saves updated payload', async () => {
    const user = userEvent.setup();
    employeeApi.updateEmployee.mockResolvedValue({
      ...MOCK_EMPLOYEE,
      firstName: 'AshaUpdated',
    });

    renderEditRoute();

    const firstNameInput = await screen.findByLabelText(/First Name/i);
    expect(firstNameInput).toHaveValue('Asha');
    expect(screen.getByLabelText(/Last Name/i)).toHaveValue('Rao');
    expect(screen.getByLabelText(/Email/i)).toHaveValue('asha@example.com');
    expect(screen.getByLabelText('Country')).toHaveValue('1');
    expect(screen.getByLabelText('City')).toHaveValue('10');
    expect(screen.getByLabelText('AWS')).toBeChecked();
    expect(screen.getByLabelText('DevOps')).not.toBeChecked();

    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'AshaUpdated');
    await user.selectOptions(screen.getByLabelText('City'), '11');
    await user.click(screen.getByLabelText('DevOps'));

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(employeeApi.updateEmployee).toHaveBeenCalledWith('1', {
      firstName: 'AshaUpdated',
      lastName: 'Rao',
      email: 'asha@example.com',
      mobileNumber: '9876543210',
      dateOfBirth: '1996-05-10',
      gender: 'FEMALE',
      address: 'Tech Park',
      countryId: 1,
      cityId: 11,
      otherCity: false,
      otherCityName: null,
      skillIds: [100, 101],
    });
    expect(await screen.findByText('Employee Search Destination')).toBeVisible();
  });

  it('shows error banner when employee fetch fails', async () => {
    employeeApi.getEmployeeById.mockRejectedValueOnce({ message: 'Employee not found with id: 1' });
    renderEditRoute();

    expect(await screen.findByRole('alert')).toHaveTextContent('Employee not found with id: 1');
    expect(screen.getByRole('link', { name: 'Back to Search' })).toHaveAttribute('href', '/employees');
  });

  it('displays backend 409 conflict error without navigating away', async () => {
    const user = userEvent.setup();
    employeeApi.updateEmployee.mockRejectedValueOnce({
      status: 409,
      message: 'Another active employee already exists with email: asha@example.com',
      fieldErrors: {},
    });

    renderEditRoute();
    await screen.findByLabelText(/First Name/i);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Another active employee already exists with email: asha@example.com',
    );
    expect(screen.queryByText('Employee Search Destination')).not.toBeInTheDocument();
  });
});

