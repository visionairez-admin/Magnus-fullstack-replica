// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import MultipleTabsPage from './MultipleTabsPage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <MultipleTabsPage />
    </MemoryRouter>,
  );
}

describe('MultipleTabsPage', () => {
  it('renders heading, breadcrumb, and all three tabs with Plan to Succeed active by default', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Tabs' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Tabs')).toBeInTheDocument();

    const tab1 = screen.getByRole('tab', { name: 'Plan to Succeed' });
    const tab2 = screen.getByRole('tab', { name: 'UnLearning' });
    const tab3 = screen.getByRole('tab', { name: 'Ways of Unlearning' });

    expect(tab1).toHaveAttribute('aria-selected', 'true');
    expect(tab2).toHaveAttribute('aria-selected', 'false');
    expect(tab3).toHaveAttribute('aria-selected', 'false');

    expect(screen.getByText(/first 45 days/i)).toBeVisible();
    expect(screen.getByLabelText('Plan to Succeed - Field 1')).toBeVisible();
    expect(screen.getByLabelText('Plan to Succeed - Field 2')).toBeVisible();
  });

  it('switches tabs to show corresponding content and two inputs per tab', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('tab', { name: 'UnLearning' }));
    expect(screen.getByRole('tab', { name: 'UnLearning' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/removing what no longer works|outdated knowledge/i)).toBeVisible();
    expect(screen.getByLabelText('UnLearning - Field 1')).toBeVisible();
    expect(screen.getByLabelText('UnLearning - Field 2')).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'Ways of Unlearning' }));
    expect(screen.getByRole('tab', { name: 'Ways of Unlearning' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/questioning existing knowledge/i)).toBeVisible();
    expect(screen.getByLabelText('Ways of Unlearning - Field 1')).toBeVisible();
    expect(screen.getByLabelText('Ways of Unlearning - Field 2')).toBeVisible();
  });

  it('retains typed values across all six inputs when switching tabs', async () => {
    const user = userEvent.setup();
    renderPage();

    // Tab 1 inputs
    await user.type(screen.getByLabelText('Plan to Succeed - Field 1'), 'Plan value 1');
    await user.type(screen.getByLabelText('Plan to Succeed - Field 2'), 'Plan value 2');

    // Tab 2 inputs
    await user.click(screen.getByRole('tab', { name: 'UnLearning' }));
    await user.type(screen.getByLabelText('UnLearning - Field 1'), 'Unlearn value 1');
    await user.type(screen.getByLabelText('UnLearning - Field 2'), 'Unlearn value 2');

    // Tab 3 inputs
    await user.click(screen.getByRole('tab', { name: 'Ways of Unlearning' }));
    await user.type(screen.getByLabelText('Ways of Unlearning - Field 1'), 'Ways value 1');
    await user.type(screen.getByLabelText('Ways of Unlearning - Field 2'), 'Ways value 2');

    // Switch back and verify every value is retained
    await user.click(screen.getByRole('tab', { name: 'Plan to Succeed' }));
    expect(screen.getByLabelText('Plan to Succeed - Field 1')).toHaveValue('Plan value 1');
    expect(screen.getByLabelText('Plan to Succeed - Field 2')).toHaveValue('Plan value 2');

    await user.click(screen.getByRole('tab', { name: 'UnLearning' }));
    expect(screen.getByLabelText('UnLearning - Field 1')).toHaveValue('Unlearn value 1');
    expect(screen.getByLabelText('UnLearning - Field 2')).toHaveValue('Unlearn value 2');

    await user.click(screen.getByRole('tab', { name: 'Ways of Unlearning' }));
    expect(screen.getByLabelText('Ways of Unlearning - Field 1')).toHaveValue('Ways value 1');
    expect(screen.getByLabelText('Ways of Unlearning - Field 2')).toHaveValue('Ways value 2');
  });

  it('supports keyboard ArrowRight and ArrowLeft navigation between tabs', async () => {
    const user = userEvent.setup();
    renderPage();

    const tab1 = screen.getByRole('tab', { name: 'Plan to Succeed' });
    tab1.focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'UnLearning' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'UnLearning' })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(tab1).toHaveAttribute('aria-selected', 'true');
    expect(tab1).toHaveFocus();
  });
});

