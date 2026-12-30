// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import AccordionPanel from '../../../components/common/AccordionPanel.jsx';
import CollapsibleContentPage from './CollapsibleContentPage.jsx';
import { COLLAPSIBLE_ITEMS } from './collapsibleData.js';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <CollapsibleContentPage />
    </MemoryRouter>,
  );
}

describe('CollapsibleContentPage', () => {
  it('renders heading, breadcrumb, both tabs, and all 8 verified headings', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Collapsible Content' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Collapsible Content')).toBeInTheDocument();

    expect(screen.getByRole('tab', { name: 'Single Collapse' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Multiple Collapse' })).toHaveAttribute('aria-selected', 'false');

    const singlePanel = screen.getByRole('tabpanel', { name: 'Single Collapse' });
    for (const item of COLLAPSIBLE_ITEMS) {
      const btn = within(singlePanel).getByRole('button', { name: item.heading });
      expect(btn).toBeVisible();
      expect(btn).toHaveAttribute('aria-expanded', 'false');
    }
  });

  it('allows only one panel open at a time in Single Collapse', async () => {
    const user = userEvent.setup();
    renderPage();

    const singlePanel = screen.getByRole('tabpanel', { name: 'Single Collapse' });
    const firstBtn = within(singlePanel).getByRole('button', {
      name: 'Know your goals and Prioritize Wisely',
    });
    const secondBtn = within(singlePanel).getByRole('button', {
      name: 'Be focused and Eliminate Distractions',
    });

    await user.click(firstBtn);
    expect(firstBtn).toHaveAttribute('aria-expanded', 'true');
    expect(within(singlePanel).getByRole('region', { name: 'Know your goals and Prioritize Wisely' })).toBeVisible();

    await user.click(secondBtn);
    expect(firstBtn).toHaveAttribute('aria-expanded', 'false');
    expect(secondBtn).toHaveAttribute('aria-expanded', 'true');
    expect(within(singlePanel).getByRole('region', { name: 'Be focused and Eliminate Distractions' })).toBeVisible();

    // Clicking the open panel collapses it
    await user.click(secondBtn);
    expect(secondBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it('allows multiple panels to remain open simultaneously in Multiple Collapse', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('tab', { name: 'Multiple Collapse' }));
    const multiPanel = screen.getByRole('tabpanel', { name: 'Multiple Collapse' });

    const firstBtn = within(multiPanel).getByRole('button', {
      name: 'Chose the right mentor to Succeed in career',
    });
    const secondBtn = within(multiPanel).getByRole('button', {
      name: 'Collaborate with Colleagues',
    });
    const thirdBtn = within(multiPanel).getByRole('button', {
      name: 'Learn Anything Quickly',
    });

    await user.click(firstBtn);
    await user.click(secondBtn);
    await user.click(thirdBtn);

    expect(firstBtn).toHaveAttribute('aria-expanded', 'true');
    expect(secondBtn).toHaveAttribute('aria-expanded', 'true');
    expect(thirdBtn).toHaveAttribute('aria-expanded', 'true');

    // Closing one does not close the others
    await user.click(secondBtn);
    expect(firstBtn).toHaveAttribute('aria-expanded', 'true');
    expect(secondBtn).toHaveAttribute('aria-expanded', 'false');
    expect(thirdBtn).toHaveAttribute('aria-expanded', 'true');
  });

  it('supports keyboard ArrowDown/ArrowUp/Home/End navigation and Enter toggle', async () => {
    const user = userEvent.setup();
    renderPage();

    const singlePanel = screen.getByRole('tabpanel', { name: 'Single Collapse' });
    const buttons = within(singlePanel).getAllByRole('button');

    buttons[0].focus();
    await user.keyboard('{ArrowDown}');
    expect(buttons[1]).toHaveFocus();

    await user.keyboard('{End}');
    expect(buttons[buttons.length - 1]).toHaveFocus();

    await user.keyboard('{Home}');
    expect(buttons[0]).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Enter}');
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders non-empty educational paragraphs and lines for every section', async () => {
    const user = userEvent.setup();
    renderPage();

    const singlePanel = screen.getByRole('tabpanel', { name: 'Single Collapse' });
    for (const item of COLLAPSIBLE_ITEMS) {
      expect(Array.isArray(item.paragraphs)).toBe(true);
      expect(item.paragraphs.length).toBeGreaterThan(0);

      const btn = within(singlePanel).getByRole('button', { name: item.heading });
      await user.click(btn);
      const region = within(singlePanel).getByRole('region', { name: item.heading });
      for (const paragraph of item.paragraphs) {
        expect(within(region).getByText(paragraph)).toBeVisible();
      }
    }
  });

  it('renders multi-paragraph and multi-line accordion content without truncation', () => {
    render(
      <AccordionPanel
        idPrefix="test-multi"
        items={[
          {
            id: 'sample',
            heading: 'Sample Section',
            paragraphs: ['First paragraph text.', 'Second line item.', 'Third line item.'],
          },
        ]}
        expandedIds={['sample']}
        onToggle={() => {}}
      />,
    );

    expect(screen.getByText('First paragraph text.')).toBeVisible();
    expect(screen.getByText('Second line item.')).toBeVisible();
    expect(screen.getByText('Third line item.')).toBeVisible();
  });
});

