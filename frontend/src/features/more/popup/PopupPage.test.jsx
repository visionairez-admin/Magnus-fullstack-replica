// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import PopupPage from './PopupPage.jsx';
import { IN_WINDOW_MODAL, POPUP_LINKS } from './popupData.js';

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <PopupPage />
    </MemoryRouter>,
  );
}

describe('PopupPage', () => {
  it('renders verified heading, breadcrumb, section heading, and all popup controls', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Popup' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Popup')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Popups' })).toBeInTheDocument();

    for (const item of POPUP_LINKS) {
      const link = screen.getByRole('link', { name: item.label });
      expect(link).toHaveAttribute('href', item.url);
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    expect(screen.getByRole('button', { name: 'Duplicate Tab' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'In Window Popup' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Alert Box' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Confirm Box' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Prompt Box' })).toBeVisible();
  });

  it('opens external popup links with noopener,noreferrer and handles blocked popups gracefully', async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, 'open').mockReturnValue({});
    renderPage();

    await user.click(screen.getByRole('link', { name: 'Popup One' }));
    expect(openSpy).toHaveBeenCalledWith('https://www.google.com', '_blank', 'noopener,noreferrer');

    await user.click(screen.getByRole('link', { name: 'Popup Duplicate' }));
    expect(openSpy).toHaveBeenCalledWith(
      'https://www.javatpoint.com/java-tutorial',
      '_blank',
      'noopener,noreferrer',
    );

    // Blocked popup warning
    openSpy.mockReturnValueOnce(null);
    await user.click(screen.getByRole('link', { name: 'Popup Two' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/blocked by the browser/i);
  });

  it('opens a duplicate of the current page on Duplicate Tab click', async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, 'open').mockReturnValue({});
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Duplicate Tab' }));
    expect(openSpy).toHaveBeenCalledWith(window.location.href, '_blank', 'noopener,noreferrer');
  });

  it('opens In Window Popup modal, closes via x, Close button, and Escape, and restores focus', async () => {
    const user = userEvent.setup();
    renderPage();

    const trigger = screen.getByRole('button', { name: 'In Window Popup' });

    // Open and close via × (header close button)
    await user.click(trigger);
    let dialog = screen.getByRole('dialog');
    expect(dialog).toBeVisible();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('heading', { name: IN_WINDOW_MODAL.title })).toBeVisible();
    expect(within(dialog).getByRole('heading', { name: IN_WINDOW_MODAL.bodyHeading })).toBeVisible();
    expect(within(dialog).getByText(IN_WINDOW_MODAL.description)).toBeVisible();

    const closeButtons = within(dialog).getAllByRole('button', { name: 'Close' });
    await user.click(closeButtons[0]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open and close via footer Close button
    await user.click(trigger);
    dialog = screen.getByRole('dialog');
    const footerClose = within(dialog).getAllByRole('button', { name: 'Close' })[1];
    await user.click(footerClose);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open and close via Escape
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('handles Alert Box, Confirm Box, and Prompt Box native dialogs and displays results', async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const confirmSpy = vi.spyOn(window, 'confirm');
    const promptSpy = vi.spyOn(window, 'prompt');

    renderPage();

    await user.click(screen.getByRole('button', { name: 'Alert Box' }));
    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Alert Box was displayed.');

    confirmSpy.mockReturnValueOnce(true);
    await user.click(screen.getByRole('button', { name: 'Confirm Box' }));
    expect(screen.getByRole('status')).toHaveTextContent('Confirm Box: You pressed OK!');

    confirmSpy.mockReturnValueOnce(false);
    await user.click(screen.getByRole('button', { name: 'Confirm Box' }));
    expect(screen.getByRole('status')).toHaveTextContent('Confirm Box: You pressed Cancel!');

    promptSpy.mockReturnValueOnce('Magnus');
    await user.click(screen.getByRole('button', { name: 'Prompt Box' }));
    expect(screen.getByRole('status')).toHaveTextContent('Prompt Box: Hello Magnus!');

    promptSpy.mockReturnValueOnce(null);
    await user.click(screen.getByRole('button', { name: 'Prompt Box' }));
    expect(screen.getByRole('status')).toHaveTextContent('Prompt Box: User cancelled the prompt.');
  });
});

