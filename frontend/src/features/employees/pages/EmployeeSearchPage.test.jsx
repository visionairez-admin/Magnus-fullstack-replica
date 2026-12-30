// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import EmployeeSearchPage from './EmployeeSearchPage.jsx';
import * as employeeApi from '../api/employeeApi.js';

vi.mock('../api/employeeApi.js', () => ({
  searchEmployees: vi.fn(),
  softDeleteEmployee: vi.fn(),
}));

const SAMPLE_EMPLOYEES = [
  {
    id: 1,
    firstName: 'Asha',
    lastName: 'Rao',
    mobileNumber: '9876543210',
    email: 'asha@example.com',
    gender: 'FEMALE',
    dateOfBirth: '1996-05-10',
    countryName: 'India',
    cityName: 'Hyderabad',
    otherCity: false,
    otherCityName: null,
  },
  {
    id: 2,
    firstName: 'Ravi',
    lastName: 'Kumar',
    mobileNumber: '9123456789',
    email: 'ravi@example.com',
    gender: 'MALE',
    dateOfBirth: '1994-08-20',
    countryName: 'India',
    cityName: null,
    otherCity: true,
    otherCityName: 'Warangal',
  },
];

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <EmployeeSearchPage />
    </MemoryRouter>,
  );
}

describe('EmployeeSearchPage', () => {
  it('renders employee table, columns, Add Employee link, and rows', async () => {
    employeeApi.searchEmployees.mockResolvedValue({
      content: SAMPLE_EMPLOYEES,
      page: 0,
      size: 10,
      totalElements: 2,
      totalPages: 1,
      first: true,
      last: true,
    });

    renderPage();

    expect(screen.getByText('Loading employees...')).toBeVisible();
    expect(await screen.findByText('Asha')).toBeVisible();
    expect(screen.getByText('Ravi')).toBeVisible();
    expect(screen.getByText('Hyderabad')).toBeVisible();
    expect(screen.getByText('Warangal')).toBeVisible();

    for (const col of [
      'First Name',
      'Last Name',
      'Mobile No',
      'Email Id',
      'Gender',
      'Birth Date',
      'Country',
      'City',
      'Action',
    ]) {
      expect(screen.getByRole('columnheader', { name: col })).toBeInTheDocument();
    }

    expect(screen.getByRole('link', { name: /Add Employee/i })).toHaveAttribute('href', '/employees/new');
    expect(screen.getByRole('link', { name: 'Edit Asha Rao' })).toHaveAttribute('href', '/employees/1/edit');
  });

  it('renders empty and error states', async () => {
    employeeApi.searchEmployees.mockResolvedValueOnce({
      content: [],
      page: 0,
      size: 10,
      totalElements: 0,
      totalPages: 0,
      first: true,
      last: true,
    });

    const { unmount } = renderPage();
    expect(await screen.findByText('No employees found.')).toBeVisible();
    unmount();

    employeeApi.searchEmployees.mockRejectedValueOnce({ message: 'Database unavailable' });
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
  });

  it('searches by Name and Mobile No, resets to page 0, and clears filters', async () => {
    const user = userEvent.setup();
    employeeApi.searchEmployees.mockResolvedValue({
      content: SAMPLE_EMPLOYEES,
      page: 0,
      size: 10,
      totalElements: 2,
      totalPages: 1,
      first: true,
      last: true,
    });

    renderPage();
    await screen.findByText('Asha');

    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Mobile No'), '9876');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(employeeApi.searchEmployees).toHaveBeenLastCalledWith({
      name: 'Asha',
      mobile: '9876',
      page: 0,
      size: 10,
    });

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(screen.getByLabelText('Mobile No')).toHaveValue('');
    expect(employeeApi.searchEmployees).toHaveBeenLastCalledWith({
      name: '',
      mobile: '',
      page: 0,
      size: 10,
    });
  });

  it('supports server-side pagination while preserving active search filters', async () => {
    const user = userEvent.setup();
    employeeApi.searchEmployees
      .mockResolvedValueOnce({
        content: [SAMPLE_EMPLOYEES[0]],
        page: 0,
        size: 10,
        totalElements: 25,
        totalPages: 3,
        first: true,
        last: false,
      })
      .mockResolvedValueOnce({
        content: [SAMPLE_EMPLOYEES[0]],
        page: 0,
        size: 10,
        totalElements: 25,
        totalPages: 3,
        first: true,
        last: false,
      })
      .mockResolvedValueOnce({
        content: [SAMPLE_EMPLOYEES[1]],
        page: 1,
        size: 10,
        totalElements: 25,
        totalPages: 3,
        first: false,
        last: false,
      })
      .mockResolvedValueOnce({
        content: [SAMPLE_EMPLOYEES[1]],
        page: 2,
        size: 10,
        totalElements: 25,
        totalPages: 3,
        first: false,
        last: true,
      });

    renderPage();
    await screen.findByText('Asha');

    await user.type(screen.getByLabelText('Name'), 'test');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByText(/Page 1 of 3/);

    expect(screen.getByRole('button', { name: 'First' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Last' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText(/Page 2 of 3/)).toBeVisible();
    expect(employeeApi.searchEmployees).toHaveBeenLastCalledWith({
      name: 'test',
      mobile: '',
      page: 1,
      size: 10,
    });

    await user.click(screen.getByRole('button', { name: 'Last' }));
    expect(await screen.findByText(/Page 3 of 3/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Last' })).toBeDisabled();
  });

  it('opens delete confirmation modal, deletes employee, and refreshes list', async () => {
    const user = userEvent.setup();
    employeeApi.searchEmployees
      .mockResolvedValueOnce({
        content: SAMPLE_EMPLOYEES,
        page: 0,
        size: 10,
        totalElements: 2,
        totalPages: 1,
        first: true,
        last: true,
      })
      .mockResolvedValueOnce({
        content: [SAMPLE_EMPLOYEES[1]],
        page: 0,
        size: 10,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      });
    employeeApi.softDeleteEmployee.mockResolvedValueOnce();

    renderPage();
    await screen.findByText('Asha');

    await user.click(screen.getByRole('button', { name: 'Delete Asha Rao' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Asha Rao/)).toBeVisible();

    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(employeeApi.softDeleteEmployee).toHaveBeenCalledWith(1);
    expect(await screen.findByText('Employee "Asha Rao" deleted successfully.')).toBeVisible();
    expect(screen.queryByText('Asha')).not.toBeInTheDocument();
    expect(screen.getByText('Ravi')).toBeVisible();
  });

  it('keeps row and displays error if delete fails', async () => {
    const user = userEvent.setup();
    employeeApi.searchEmployees.mockResolvedValue({
      content: SAMPLE_EMPLOYEES,
      page: 0,
      size: 10,
      totalElements: 2,
      totalPages: 1,
      first: true,
      last: true,
    });
    employeeApi.softDeleteEmployee.mockRejectedValueOnce({ message: 'Delete failed on server.' });

    renderPage();
    await screen.findByText('Asha');

    await user.click(screen.getByRole('button', { name: 'Delete Asha Rao' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Delete failed on server.');
    expect(screen.getByText('Asha')).toBeVisible();
  });
});

