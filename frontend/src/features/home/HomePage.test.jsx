// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './HomePage.jsx';
import * as employeeApi from '../employees/api/employeeApi.js';

vi.mock('../employees/api/employeeApi.js', () => ({
  searchEmployees: vi.fn(),
  searchDeletedEmployees: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage Dashboard', () => {
  it('loads and displays live active/deleted counts, quick actions, and recent employees', async () => {
    employeeApi.searchEmployees.mockResolvedValueOnce({
      content: [
        {
          id: 10,
          firstName: 'Asha',
          lastName: 'Rao',
          email: 'asha@example.com',
          mobileNumber: '9876543210',
          countryName: 'India',
        },
      ],
      totalElements: 12,
    });
    employeeApi.searchDeletedEmployees.mockResolvedValueOnce({
      content: [],
      totalElements: 3,
    });

    renderPage();

    expect(screen.getByRole('heading', { name: 'Welcome to Magnus Replica' })).toBeInTheDocument();
    expect(await screen.findByText('Asha Rao')).toBeVisible();
    expect(screen.getByTestId('stat-active-count')).toHaveTextContent('12');
    expect(screen.getByTestId('stat-deleted-count')).toHaveTextContent('3');
    expect(screen.getByRole('link', { name: /Create Employee/i })).toHaveAttribute('href', '/employees/new');
    expect(screen.getByRole('link', { name: /Search Employees/i })).toHaveAttribute('href', '/employees');
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/employees/10/edit');
  });

  it('displays empty state when no active employees exist', async () => {
    employeeApi.searchEmployees.mockResolvedValueOnce({ content: [], totalElements: 0 });
    employeeApi.searchDeletedEmployees.mockResolvedValueOnce({ content: [], totalElements: 0 });

    renderPage();

    expect(await screen.findByText(/No active employees found yet/i)).toBeVisible();
    expect(screen.getByTestId('stat-active-count')).toHaveTextContent('0');
    expect(screen.getByTestId('stat-deleted-count')).toHaveTextContent('0');
  });

  it('handles backend error gracefully without fake counts', async () => {
    employeeApi.searchEmployees.mockRejectedValueOnce({ message: 'Unable to reach server' });
    employeeApi.searchDeletedEmployees.mockRejectedValueOnce({ message: 'Unable to reach server' });

    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to reach server');
    expect(screen.getByTestId('stat-active-count')).toHaveTextContent('—');
    expect(screen.getByTestId('stat-deleted-count')).toHaveTextContent('—');
  });
});

