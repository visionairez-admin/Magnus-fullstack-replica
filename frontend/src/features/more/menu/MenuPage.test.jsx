// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import MenuPage from './MenuPage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <MenuPage />
    </MemoryRouter>,
  );
}

describe('MenuPage', () => {
  it('renders heading, breadcrumb, and both menu tabs with Single Menus active by default', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Menu')).toBeInTheDocument();

    expect(screen.getByRole('tab', { name: 'Single Menus' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Sub Menus' })).toHaveAttribute('aria-selected', 'false');

    const singleNav = screen.getByRole('navigation', { name: 'Single Menus' });
    expect(within(singleNav).getByRole('button', { name: 'Testing' })).toBeVisible();
    expect(within(singleNav).getByRole('button', { name: 'Java' })).toBeVisible();
    expect(within(singleNav).getByRole('button', { name: '.Net' })).toBeVisible();
    expect(within(singleNav).getByRole('button', { name: 'Data Base' })).toBeVisible();
  });

  it('selects single menu items and marks only the active item', async () => {
    const user = userEvent.setup();
    renderPage();

    const singleNav = screen.getByRole('navigation', { name: 'Single Menus' });
    const testingBtn = within(singleNav).getByRole('button', { name: 'Testing' });
    const databaseBtn = within(singleNav).getByRole('button', { name: 'Data Base' });

    await user.click(testingBtn);
    expect(testingBtn).toHaveAttribute('aria-pressed', 'true');
    expect(testingBtn).toHaveClass('active');
    expect(screen.getByRole('status')).toHaveTextContent('You Have Selected Testing Menu Option.');

    await user.click(databaseBtn);
    expect(testingBtn).toHaveAttribute('aria-pressed', 'false');
    expect(databaseBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('You Have Selected Data Base Menu Option.');
  });

  it('expands and collapses submenus and selects child items', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('tab', { name: 'Sub Menus' }));

    const subNav = screen.getByRole('navigation', { name: 'Sub Menus' });
    const testingParent = within(subNav).getByRole('button', { name: 'Testing' });
    const javaParent = within(subNav).getByRole('button', { name: 'JAVA' });
    const dotnetParent = within(subNav).getByRole('button', { name: '.Net' });
    const dbParent = within(subNav).getByRole('button', { name: 'Database' });

    expect(testingParent).toHaveAttribute('aria-expanded', 'false');
    expect(within(subNav).queryByRole('button', { name: 'Selenium' })).not.toBeInTheDocument();

    // Expand Testing and verify all 4 children
    await user.click(testingParent);
    expect(testingParent).toHaveAttribute('aria-expanded', 'true');
    expect(within(subNav).getByRole('button', { name: 'Selenium' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'Manual Testing' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'DB Testing' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'Unit Testing' })).toBeVisible();

    // Select a child item
    const seleniumBtn = within(subNav).getByRole('button', { name: 'Selenium' });
    await user.click(seleniumBtn);
    expect(seleniumBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('You Have Selected Testing > Selenium Menu Option.');

    // Collapse Testing
    await user.click(testingParent);
    expect(testingParent).toHaveAttribute('aria-expanded', 'false');
    expect(within(subNav).queryByRole('button', { name: 'Selenium' })).not.toBeInTheDocument();

    // Verify JAVA, .Net, and Database children labels
    await user.click(javaParent);
    expect(within(subNav).getByRole('button', { name: 'Adv Java' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'Core Java' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'Spring' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'Hibernate' })).toBeVisible();

    await user.click(dotnetParent);
    expect(within(subNav).getByRole('button', { name: 'C#' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'ASP.NET' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'ADO.NET' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'MVC' })).toBeVisible();

    await user.click(dbParent);
    expect(within(subNav).getByRole('button', { name: 'SQL' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'My Sql' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'Oracle' })).toBeVisible();
    expect(within(subNav).getByRole('button', { name: 'H2' })).toBeVisible();
  });

  it('supports keyboard navigation, expand with ArrowRight, and collapse with ArrowLeft', async () => {
    const user = userEvent.setup();
    renderPage();

    // Single menu arrow down
    const singleNav = screen.getByRole('navigation', { name: 'Single Menus' });
    const testingSingle = within(singleNav).getByRole('button', { name: 'Testing' });
    testingSingle.focus();
    await user.keyboard('{ArrowDown}');
    expect(within(singleNav).getByRole('button', { name: 'Java' })).toHaveFocus();

    // Switch to Sub Menus and test ArrowRight / ArrowLeft
    await user.click(screen.getByRole('tab', { name: 'Sub Menus' }));
    const subNav = screen.getByRole('navigation', { name: 'Sub Menus' });
    const testingParent = within(subNav).getByRole('button', { name: 'Testing' });
    testingParent.focus();

    await user.keyboard('{ArrowRight}');
    expect(testingParent).toHaveAttribute('aria-expanded', 'true');
    expect(within(subNav).getByRole('button', { name: 'Selenium' })).toBeVisible();

    await user.keyboard('{ArrowLeft}');
    expect(testingParent).toHaveAttribute('aria-expanded', 'false');
    expect(within(subNav).queryByRole('button', { name: 'Selenium' })).not.toBeInTheDocument();
  });
});

