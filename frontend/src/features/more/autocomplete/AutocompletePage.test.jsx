// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import AutocompletePage from './AutocompletePage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <AutocompletePage />
    </MemoryRouter>,
  );
}

function getActiveTagsInput(panelName) {
  return within(screen.getByRole('tabpanel', { name: panelName })).getByLabelText('Tags:');
}

describe('AutocompletePage', () => {
  it('renders heading, breadcrumb, and both tabs with Single Values active by default', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Autocomplete' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Autocomplete')).toBeInTheDocument();

    expect(screen.getByRole('tab', { name: 'Single Values' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Multiple Values' })).toHaveAttribute('aria-selected', 'false');
    expect(getActiveTagsInput('Single Values')).toBeVisible();
  });

  it('shows filtered suggestions as the user types and selects a single value', async () => {
    const user = userEvent.setup();
    renderPage();

    const input = getActiveTagsInput('Single Values');
    await user.type(input, 'ja');

    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByRole('option', { name: 'Java' })).toBeVisible();
    expect(within(listbox).getByRole('option', { name: 'JavaScript' })).toBeVisible();

    await user.click(within(listbox).getByRole('option', { name: 'JavaScript' }));
    expect(input).toHaveValue('JavaScript');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('supports multiple selection, duplicate prevention, and chip removal', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('tab', { name: 'Multiple Values' }));
    const input = getActiveTagsInput('Multiple Values');

    // Add Java
    await user.type(input, 'ja');
    await user.click(screen.getByRole('option', { name: 'Java' }));
    expect(input).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Remove Java' })).toBeVisible();

    // Typing "ja" again should exclude Java (duplicate prevention)
    await user.type(input, 'ja');
    const listbox = screen.getByRole('listbox');
    expect(within(listbox).queryByRole('option', { name: 'Java' })).not.toBeInTheDocument();
    expect(within(listbox).getByRole('option', { name: 'JavaScript' })).toBeVisible();

    // Add JavaScript
    await user.click(within(listbox).getByRole('option', { name: 'JavaScript' }));
    expect(screen.getByRole('button', { name: 'Remove Java' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Remove JavaScript' })).toBeVisible();

    // Remove Java
    await user.click(screen.getByRole('button', { name: 'Remove Java' }));
    expect(screen.queryByRole('button', { name: 'Remove Java' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove JavaScript' })).toBeVisible();

    // Java can be suggested again after removal
    await user.type(input, 'ja');
    expect(screen.getByRole('option', { name: 'Java' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'JavaScript' })).not.toBeInTheDocument();
  });

  it('supports ArrowDown, ArrowUp, Enter to select, and Escape to close suggestions', async () => {
    const user = userEvent.setup();
    renderPage();

    const input = getActiveTagsInput('Single Values');
    await user.type(input, 'p');

    // Escape closes suggestions
    expect(screen.getByRole('listbox')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    // ArrowDown re-opens and highlights options, Enter selects highlighted option
    await user.keyboard('{ArrowDown}');
    const listbox = screen.getByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowDown}');
    expect(options[1]).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowUp}');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    const expectedSelection = options[0].textContent;
    await user.keyboard('{Enter}');
    expect(input).toHaveValue(expectedSelection);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows no matching options message when query matches nothing', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(getActiveTagsInput('Single Values'), 'zzzzz');
    expect(screen.getByText('No matching options')).toBeVisible();
  });
});
