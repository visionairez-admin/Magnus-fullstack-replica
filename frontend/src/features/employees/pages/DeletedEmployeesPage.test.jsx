// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import DeletedEmployeesPage from './DeletedEmployeesPage.jsx';
import * as employeeApi from '../api/employeeApi.js';

vi.mock('../api/employeeApi.js', () => ({
  searchDeletedEmployees: vi.fn(),
  restoreEmployee: vi.fn(),
}));

const DELETED_EMPLOYEES = [
  {
    id: 5,
    firstName: 'Meera',
    lastName: 'Nair',
    mobileNumber: '9988776655',
    email: 'meera@example.com',
    gender: 'FEMALE',
    dateOfBirth: '1995-02-14',
    countryName: 'India',
    cityName: 'Bengaluru',
    otherCity: false,
    otherCityName: null,
    isDeleted: true,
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
      <DeletedEmployeesPage />
    </MemoryRouter>,
  );
}

describe('DeletedEmployeesPage', () => {
  it('renders deleted employees list and empty/error states', async () => {
    employeeApi.searchDeletedEmployees.mockResolvedValueOnce({
      content: DELETED_EMPLOYEES,
      page: 0,
      size: 10,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
    });

    const { unmount } = renderPage();
    expect(await screen.findByText('Meera')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Restore Meera Nair' })).toBeVisible();
    unmount();

    employeeApi.searchDeletedEmployees.mockResolvedValueOnce({
      content: [],
      page: 0,
      size: 10,
      totalElements: 0,
      totalPages: 0,
      first: true,
      last: true,
    });
    renderPage();
    expect(await screen.findByText('No deleted employees found.')).toBeVisible();
  });

  it('confirms restoration, calls PATCH restore API, and refreshes deleted list', async () => {
    const user = userEvent.setup();
    employeeApi.searchDeletedEmployees
      .mockResolvedValueOnce({
        content: DELETED_EMPLOYEES,
        page: 0,
        size: 10,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
      .mockResolvedValueOnce({
        content: [],
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
      });
    employeeApi.restoreEmployee.mockResolvedValueOnce({ ...DELETED_EMPLOYEES[0], isDeleted: false });

    renderPage();
    await screen.findByText('Meera');

    await user.click(screen.getByRole('button', { name: 'Restore Meera Nair' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Meera Nair/)).toBeVisible();

    await user.click(within(dialog).getByRole('button', { name: 'Restore' }));

    expect(employeeApi.restoreEmployee).toHaveBeenCalledWith(5);
    expect(await screen.findByText('Employee "Meera Nair" restored successfully.')).toBeVisible();
    expect(await screen.findByText('No deleted employees found.')).toBeVisible();
  });

  it('displays 409 conflict error when restoring collides with an active email', async () => {
    const user = userEvent.setup();
    employeeApi.searchDeletedEmployees.mockResolvedValue({
      content: DELETED_EMPLOYEES,
      page: 0,
      size: 10,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
    });
    employeeApi.restoreEmployee.mockRejectedValueOnce({
      status: 409,
      message: 'Cannot restore employee: another active employee already uses email: meera@example.com',
    });

    renderPage();
    await screen.findByText('Meera');

    await user.click(screen.getByRole('button', { name: 'Restore Meera Nair' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Restore' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cannot restore employee: another active employee already uses email: meera@example.com',
    );
    expect(screen.getByText('Meera')).toBeVisible();
  });
});

