// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import EmployeeCreatePage from './EmployeeCreatePage.jsx';
import * as employeeApi from '../api/employeeApi.js';

vi.mock('../api/employeeApi.js', () => ({
  getCountries: vi.fn(),
  getActiveSkills: vi.fn(),
  getCitiesByCountry: vi.fn(),
  createEmployee: vi.fn(),
}));

const MOCK_COUNTRIES = [
  { id: 1, name: 'India', code: 'IN' },
  { id: 2, name: 'USA', code: 'US' },
];

const MOCK_CITIES_INDIA = [
  { id: 10, countryId: 1, name: 'Hyderabad' },
  { id: 11, countryId: 1, name: 'Bengaluru' },
];

const MOCK_SKILLS = [
  { id: 100, name: 'AWS' },
  { id: 101, name: 'DevOps' },
  { id: 102, name: 'QA-Automation' },
];

beforeEach(() => {
  vi.clearAllMocks();
  employeeApi.getCountries.mockResolvedValue(MOCK_COUNTRIES);
  employeeApi.getActiveSkills.mockResolvedValue(MOCK_SKILLS);
  employeeApi.getCitiesByCountry.mockResolvedValue(MOCK_CITIES_INDIA);
});

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <EmployeeCreatePage />
    </MemoryRouter>,
  );
}

describe('EmployeeCreatePage', () => {
  it('loads reference data and renders all required form controls', async () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Employee' })).toBeInTheDocument();
    expect(await screen.findByLabelText(/First Name/i)).toBeVisible();
    expect(screen.getByLabelText(/Last Name/i)).toBeVisible();
    expect(screen.getByLabelText(/Email/i)).toBeVisible();
    expect(screen.getByLabelText(/Mobile Number/i)).toBeVisible();
    expect(screen.getByLabelText(/Date Of Birth/i)).toBeVisible();
    expect(screen.getByLabelText('Male')).toBeChecked();
    expect(screen.getByLabelText('Female')).not.toBeChecked();
    expect(screen.getByLabelText(/Address/i)).toBeVisible();
    expect(screen.getByLabelText('Country')).toBeVisible();
    expect(screen.getByLabelText('City')).toBeDisabled();
    expect(screen.getByLabelText('Other City')).not.toBeChecked();

    expect(screen.getByRole('option', { name: 'India' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'USA' })).toBeInTheDocument();
    expect(screen.getByLabelText('AWS')).toBeInTheDocument();
    expect(screen.getByLabelText('DevOps')).toBeInTheDocument();
    expect(screen.getByLabelText('QA-Automation')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeVisible();
  });

  it('loads dependent cities when Country changes and toggles Other City input', async () => {
    const user = userEvent.setup();
    renderPage();

    const countrySelect = await screen.findByLabelText('Country');
    await user.selectOptions(countrySelect, '1');

    expect(employeeApi.getCitiesByCountry).toHaveBeenCalledWith('1');
    const citySelect = screen.getByLabelText('City');
    expect(await screen.findByRole('option', { name: 'Hyderabad' })).toBeInTheDocument();
    expect(citySelect).toBeEnabled();
    await user.selectOptions(citySelect, '10');
    expect(citySelect).toHaveValue('10');

    // Checking Other City disables City dropdown and shows Other City Name input
    await user.click(screen.getByLabelText('Other City'));
    expect(citySelect).toBeDisabled();
    expect(citySelect).toHaveValue('');
    expect(screen.getByLabelText('Other City Name')).toBeVisible();
  });

  it('validates required fields and formats on the client before submitting', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(screen.getByText('First name is required')).toBeVisible();
    expect(screen.getByText('Last name is required')).toBeVisible();
    expect(screen.getByText('Email is required')).toBeVisible();
    expect(screen.getByText('Mobile number is required')).toBeVisible();
    expect(employeeApi.createEmployee).not.toHaveBeenCalled();
  });

  it('submits valid employee payload with skills and shows success feedback', async () => {
    const user = userEvent.setup();
    employeeApi.createEmployee.mockResolvedValue({
      id: 1,
      firstName: 'Asha',
      lastName: 'Rao',
      email: 'asha@example.com',
    });

    renderPage();

    await user.type(await screen.findByLabelText(/First Name/i), 'Asha');
    await user.type(screen.getByLabelText(/Last Name/i), 'Rao');
    await user.type(screen.getByLabelText(/Email/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9876543210');
    await user.click(screen.getByLabelText('Female'));
    await user.type(screen.getByLabelText(/Address/i), 'Tech Park');
    await user.selectOptions(screen.getByLabelText('Country'), '1');
    await screen.findByRole('option', { name: 'Hyderabad' });
    await user.selectOptions(screen.getByLabelText('City'), '10');
    await user.click(screen.getByLabelText('AWS'));
    await user.click(screen.getByLabelText('DevOps'));

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Employee "Asha Rao" created successfully.')).toBeVisible();
    expect(employeeApi.createEmployee).toHaveBeenCalledWith({
      firstName: 'Asha',
      lastName: 'Rao',
      email: 'asha@example.com',
      mobileNumber: '9876543210',
      dateOfBirth: null,
      gender: 'FEMALE',
      address: 'Tech Park',
      countryId: 1,
      cityId: 10,
      otherCity: false,
      otherCityName: null,
      skillIds: [100, 101],
    });
  });

  it('displays backend fieldErrors and conflict errors clearly', async () => {
    const user = userEvent.setup();
    employeeApi.createEmployee.mockRejectedValueOnce({
      status: 400,
      message: 'One or more fields are invalid.',
      fieldErrors: {
        email: 'Must be a valid email address',
      },
    });

    renderPage();

    await user.type(await screen.findByLabelText(/First Name/i), 'Asha');
    await user.type(screen.getByLabelText(/Last Name/i), 'Rao');
    await user.type(screen.getByLabelText(/Email/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('One or more fields are invalid.')).toBeVisible();
    expect(screen.getByText('Must be a valid email address')).toBeVisible();
  });

  it('prevents duplicate submissions while saving is in progress', async () => {
    const user = userEvent.setup();
    let resolveCreate;
    employeeApi.createEmployee.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        }),
    );

    renderPage();

    await user.type(await screen.findByLabelText(/First Name/i), 'Asha');
    await user.type(screen.getByLabelText(/Last Name/i), 'Rao');
    await user.type(screen.getByLabelText(/Email/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9876543210');

    const saveBtn = screen.getByRole('button', { name: 'Save' });
    await user.click(saveBtn);

    expect(screen.getByRole('button', { name: /Saving/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Saving/i }));
    expect(employeeApi.createEmployee).toHaveBeenCalledTimes(1);

    resolveCreate({ id: 2, firstName: 'Asha', lastName: 'Rao' });
    await waitFor(() => {
      expect(screen.getByText('Employee "Asha Rao" created successfully.')).toBeVisible();
    });
  });
});

