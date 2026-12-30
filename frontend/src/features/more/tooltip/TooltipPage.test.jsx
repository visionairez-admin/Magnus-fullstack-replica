// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import TooltipPage from './TooltipPage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <TooltipPage />
    </MemoryRouter>,
  );
}

describe('TooltipPage', () => {
  it('renders page heading, breadcrumb, section heading, and button text', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Tooltip' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Tooltip')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tooltips' })).toBeInTheDocument();

    const button = screen.getByRole('button', { name: 'Check the Tooltip Before You Click.' });
    expect(button).toBeVisible();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('shows tooltip on mouse hover and hides it when pointer leaves', async () => {
    const user = userEvent.setup();
    renderPage();

    const button = screen.getByRole('button', { name: 'Check the Tooltip Before You Click.' });

    await user.hover(button);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toBeVisible();
    expect(tooltip).toHaveTextContent(/Thank you for checking this tooltip/i);
    expect(button).toHaveAttribute('aria-describedby', tooltip.id);

    await user.unhover(button);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(button).not.toHaveAttribute('aria-describedby');
  });

  it('shows tooltip on keyboard focus and hides it on blur or Escape', async () => {
    const user = userEvent.setup();
    renderPage();

    const button = screen.getByRole('button', { name: 'Check the Tooltip Before You Click.' });

    await user.tab(); // Home breadcrumb link
    await user.tab(); // Tooltip button
    expect(button).toHaveFocus();

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toBeVisible();
    expect(button).toHaveAttribute('aria-describedby', tooltip.id);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(button).not.toHaveAttribute('aria-describedby');

    // Focus again after blur re-enables tooltip
    await user.tab();
    expect(button).not.toHaveFocus();
    await user.tab({ shift: true });
    expect(button).toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeVisible();
  });
});
