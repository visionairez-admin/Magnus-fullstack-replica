// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import IframesPage from './IframesPage.jsx';
import { IFRAME_FALLBACK_TEXT, IFRAME_ITEMS } from './iframesData.js';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <IframesPage />
    </MemoryRouter>,
  );
}

describe('IframesPage', () => {
  it('renders page heading, breadcrumb, section heading, and all three frame headings', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'iFrames' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More iFrames')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Iframes' })).toBeVisible();

    for (const frame of IFRAME_ITEMS) {
      expect(screen.getByRole('heading', { name: frame.title })).toBeVisible();
    }
  });

  it('renders three sandboxed iframe elements with matching accessible titles and fallback text', () => {
    renderPage();

    for (const frame of IFRAME_ITEMS) {
      const iframe = screen.getByTitle(frame.title);
      expect(iframe.tagName).toBe('IFRAME');
      expect(iframe).toHaveAttribute('sandbox', '');
      expect(iframe).toHaveTextContent(IFRAME_FALLBACK_TEXT);
      expect(iframe.parentElement).toHaveClass('ratio', 'ratio-16x9');
    }
  });

  it('displays graceful unavailable message if an iframe fails to load', async () => {
    renderPage();

    const frameOne = screen.getByTitle('Frame One');
    fireEvent.error(frameOne);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Frame One content is unavailable or blocked.',
    );
  });
});
