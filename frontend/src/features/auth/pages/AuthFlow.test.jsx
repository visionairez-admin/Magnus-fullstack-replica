// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import App from '../../../App.jsx';
import { AuthProvider, REMEMBERED_EMAIL_KEY } from '../context/AuthContext.jsx';
import * as authApi from '../api/authApi.js';

vi.mock('../api/authApi.js', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  getCurrentUser: vi.fn(),
  forgotPassword: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  authApi.getCurrentUser.mockRejectedValue({ status: 401 });
});

afterEach(() => {
  cleanup();
});

function renderApp(initialEntries = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Authentication & Login Flows', () => {
  it('renders JALA Academy login page with all required UI elements and show/hide password', async () => {
    const user = userEvent.setup();
    renderApp(['/login']);

    expect(await screen.findByRole('heading', { name: 'JALA Academy' })).toBeVisible();
    expect(screen.getByText('Use the below details to login')).toBeVisible();
    expect(screen.getByLabelText('Email')).toBeVisible();

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput).toHaveAttribute('type', 'password');

    expect(screen.getByLabelText('Remember Me')).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeVisible();
    expect(screen.getByText('OR')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Forgot Password' })).toHaveAttribute('href', '/forgot-password');
    expect(screen.getByRole('link', { name: 'Admin Login' })).toHaveAttribute('href', '/admin-login');
    expect(screen.getByRole('link', { name: /Visit JALA Academy Website/i })).toHaveAttribute(
      'href',
      'https://jalatechnologies.com/',
    );
  });

  it('validates required email and password fields before calling backend', async () => {
    const user = userEvent.setup();
    renderApp(['/login']);

    await user.click(await screen.findByRole('button', { name: 'Sign In' }));

    expect(screen.getByText('Email is required')).toBeVisible();
    expect(screen.getByText('Password is required')).toBeVisible();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('displays error message when backend rejects invalid credentials', async () => {
    const user = userEvent.setup();
    authApi.login.mockRejectedValueOnce({
      status: 401,
      message: 'Invalid email or password.',
    });

    renderApp(['/login']);

    await user.type(await screen.findByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('logs in successfully, persists Remember Me email, and redirects to Home', async () => {
    const user = userEvent.setup();
    authApi.login.mockResolvedValueOnce({
      email: 'user@example.com',
      displayName: 'JALA Trainee',
      role: 'USER',
    });

    renderApp(['/login']);

    await user.type(await screen.findByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.click(screen.getByLabelText('Remember Me'));
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('heading', { name: 'Welcome to Magnus Replica' })).toBeVisible();
    expect(localStorage.getItem(REMEMBERED_EMAIL_KEY)).toBe('user@example.com');
    expect(authApi.login).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
      rememberMe: true,
      loginType: 'USER',
    });
  });

  it('redirects unauthenticated users away from protected routes and logs out cleanly', async () => {
    const user = userEvent.setup();
    renderApp(['/employees']);

    // Redirected to /login because unauthenticated
    expect(await screen.findByRole('heading', { name: 'JALA Academy' })).toBeVisible();

    // Now simulate an authenticated user visiting /
    cleanup();
    authApi.getCurrentUser.mockResolvedValueOnce({
      email: 'user@example.com',
      displayName: 'JALA Trainee',
      role: 'USER',
    });
    authApi.logout.mockResolvedValueOnce();

    renderApp(['/']);
    expect(await screen.findByRole('heading', { name: 'Welcome to Magnus Replica' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: /Logout/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'JALA Academy' })).toBeVisible();
    });
    expect(authApi.logout).toHaveBeenCalledTimes(1);
  });

  it('navigates to Forgot Password and submits reset request', async () => {
    const user = userEvent.setup();
    authApi.forgotPassword.mockResolvedValueOnce({
      message: 'Please contact your administrator for user@example.com.',
    });

    renderApp(['/login']);
    await user.click(await screen.findByRole('link', { name: 'Forgot Password' }));

    expect(await screen.findByRole('heading', { name: 'Forgot Password' })).toBeVisible();
    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please contact your administrator for user@example.com.',
    );
  });

  it('navigates to Admin Login and authenticates with ADMIN loginType', async () => {
    const user = userEvent.setup();
    authApi.login.mockResolvedValueOnce({
      email: 'admin@example.com',
      displayName: 'Administrator',
      role: 'ADMIN',
    });

    renderApp(['/login']);
    await user.click(await screen.findByRole('link', { name: 'Admin Login' }));

    expect(await screen.findByText(/Administrator Login/i)).toBeVisible();
    await user.type(screen.getByLabelText('Email'), 'admin@example.com');
    await user.type(screen.getByLabelText('Password'), 'adminpass');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('heading', { name: 'Welcome to Magnus Replica' })).toBeVisible();
    expect(authApi.login).toHaveBeenCalledWith({
      email: 'admin@example.com',
      password: 'adminpass',
      rememberMe: false,
      loginType: 'ADMIN',
    });
  });
});

