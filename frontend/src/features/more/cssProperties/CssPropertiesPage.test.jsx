// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import CssPropertiesPage from './CssPropertiesPage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <CssPropertiesPage />
    </MemoryRouter>,
  );
}

describe('CssPropertiesPage', () => {
  it('renders page heading, breadcrumb, and all five section headings', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Css Properties' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Css Properties')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Links' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Labels' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Buttons' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Alerts' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Progress Bars' })).toBeVisible();
  });

  it('renders all five links with exact destinations', () => {
    renderPage();

    const section = screen.getByRole('region', { name: 'Links' });
    const links = [
      ['Link 1', 'http://www.growictech.com/'],
      ['Link 2', 'https://www.linkedin.com/uas/login'],
      ['Link 3', 'https://www.google.co.in/'],
      ['Link 4', 'https://www.growictech.com:2096/'],
      ['Link 5', 'http://www.restapitutorial.com/httpstatuscodes.html'],
    ];

    for (const [label, href] of links) {
      const anchor = within(section).getByRole('link', { name: label });
      expect(anchor).toHaveAttribute('href', href);
      expect(anchor).toHaveAttribute('target', '_blank');
      expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('renders all label and button variants', () => {
    renderPage();

    const labelsSection = screen.getByRole('region', { name: 'Labels' });
    for (const [text, cls] of [
      ['Default', 'text-bg-secondary'],
      ['Primary', 'text-bg-primary'],
      ['Success', 'text-bg-success'],
      ['Info', 'text-bg-info'],
      ['Warning', 'text-bg-warning'],
      ['Danger', 'text-bg-danger'],
    ]) {
      expect(within(labelsSection).getByText(text)).toHaveClass('badge', cls);
    }

    const buttonsSection = screen.getByRole('region', { name: 'Buttons' });
    for (const [text, cls] of [
      ['Default', 'btn-secondary'],
      ['Primary', 'btn-primary'],
      ['Success', 'btn-success'],
      ['Warning', 'btn-warning'],
      ['Danger', 'btn-danger'],
    ]) {
      expect(within(buttonsSection).getByRole('button', { name: text })).toHaveClass('btn', cls);
    }
  });

  it('renders all four alerts and dismisses each independently', async () => {
    const user = userEvent.setup();
    renderPage();

    const alertsSection = screen.getByRole('region', { name: 'Alerts' });
    const messages = [
      'Success! Indicates a successful or positive action.',
      'Info! Indicates a neutral informative change or action.',
      'Warning! Indicates a warning that might need attention.',
      'Danger! Indicates a dangerous or potentially negative action.',
    ];

    for (const msg of messages) {
      expect(within(alertsSection).getByText(msg)).toBeVisible();
    }

    const closeButtons = within(alertsSection).getAllByRole('button', { name: 'Close' });
    expect(closeButtons).toHaveLength(4);

    // Dismiss Info alert only
    await user.click(closeButtons[1]);
    expect(within(alertsSection).queryByText(messages[1])).not.toBeInTheDocument();
    expect(within(alertsSection).getByText(messages[0])).toBeVisible();
    expect(within(alertsSection).getByText(messages[2])).toBeVisible();
    expect(within(alertsSection).getByText(messages[3])).toBeVisible();
  });

  it('renders all four progress bars with accurate values and accessibility attributes', () => {
    renderPage();

    const progressSection = screen.getByRole('region', { name: 'Progress Bars' });
    const bars = [
      ['40% Complete (success)', 40],
      ['20% Complete', 20],
      ['60% Complete (warning)', 60],
      ['80% Complete (danger)', 80],
    ];

    for (const [label, value] of bars) {
      const bar = within(progressSection).getByRole('progressbar', { name: label });
      expect(bar).toHaveAttribute('aria-valuenow', String(value));
      expect(bar).toHaveAttribute('aria-valuemin', '0');
      expect(bar).toHaveAttribute('aria-valuemax', '100');
      expect(within(progressSection).getByText(label)).toBeVisible();
    }
  });
});

