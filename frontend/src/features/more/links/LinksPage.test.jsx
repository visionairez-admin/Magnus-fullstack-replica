// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import LinksPage from './LinksPage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <LinksPage />
    </MemoryRouter>,
  );
}

describe('LinksPage', () => {
  it('renders page heading, breadcrumb, and all four section headings', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Links' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Links')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Working Links' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Broken Links' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Image Links' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Status Codes' })).toBeVisible();
  });

  it('renders Working Links with exact labels, destinations, and safe external attributes', () => {
    renderPage();

    const section = screen.getByRole('region', { name: 'Working Links' });
    const links = [
      ['Link 1', 'http://www.workinglinks.co.uk/'],
      ['Link 2', 'https://www.google.co.in/'],
      ['Link 3', 'http://jalatechnologies.com/'],
    ];

    for (const [label, href] of links) {
      const anchor = within(section).getByRole('link', { name: label });
      expect(anchor).toHaveAttribute('href', href);
      expect(anchor).toHaveAttribute('target', '_blank');
      expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('preserves exact Broken Links destinations unchanged', () => {
    renderPage();

    const section = screen.getByRole('region', { name: 'Broken Links' });
    const brokenHref = 'https://magnus.jalatechnologies.com/Home/www.brokenlinkcheck.com/';

    for (const label of ['Link 1', 'Link 2', 'Link 3']) {
      const anchor = within(section).getByRole('link', { name: label });
      expect(anchor).toHaveAttribute('href', brokenHref);
      expect(anchor).toHaveAttribute('target', '_blank');
      expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('renders Image Links with verified alt text and destinations', () => {
    renderPage();

    const section = screen.getByRole('region', { name: 'Image Links' });
    const items = [
      ['Growic Link', 'http://www.growictech.com/'],
      ['Linkedin Link', 'https://www.linkedin.com/uas/login'],
      ['Goggle Link', 'https://www.google.co.in/'],
      ['Jala Technologies Link', 'http://jalatechnologies.com/'],
    ];

    for (const [alt, href] of items) {
      const img = within(section).getByRole('img', { name: alt });
      expect(img).toBeVisible();
      const anchor = img.closest('a');
      expect(anchor).toHaveAttribute('href', href);
      expect(anchor).toHaveAttribute('target', '_blank');
      expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('renders Status Codes links with exact labels and destinations', () => {
    renderPage();

    const section = screen.getByRole('region', { name: 'Status Codes' });
    const codes = [
      ['200', 'http://www.restapitutorial.com/httpstatuscodes.html'],
      ['301', 'https://magnus.jalatechnologies.com/ErrorHandler/RedirectPermanently'],
      ['404', 'https://magnus.jalatechnologies.com/ErrorHandler/NotFound'],
      ['500', 'https://magnus.jalatechnologies.com/ErrorHandler/InternalServerError'],
    ];

    for (const [label, href] of codes) {
      const anchor = within(section).getByRole('link', { name: label });
      expect(anchor).toHaveAttribute('href', href);
      expect(anchor).toHaveAttribute('target', '_blank');
      expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});

