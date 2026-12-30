// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import SliderPage from './SliderPage.jsx';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <SliderPage />
    </MemoryRouter>,
  );
}

describe('SliderPage', () => {
  it('renders heading, breadcrumb, and initial value 4 across all controls', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Slider' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Slider')).toBeInTheDocument();

    expect(screen.getByLabelText('Slider Control')).toHaveValue('4');
    expect(screen.getByLabelText('Slider Value')).toHaveValue('4');
    expect(screen.getByRole('status')).toHaveTextContent('Current Slider Value: 4');
  });

  it('updates text input and current value label when slider moves', () => {
    renderPage();

    const slider = screen.getByLabelText('Slider Control');
    fireEvent.change(slider, { target: { value: '7' } });

    expect(slider).toHaveValue('7');
    expect(screen.getByLabelText('Slider Value')).toHaveValue('7');
    expect(screen.getByRole('status')).toHaveTextContent('Current Slider Value: 7');
  });

  it('updates slider and label when a valid number is entered in the text input', async () => {
    const user = userEvent.setup();
    renderPage();

    const input = screen.getByLabelText('Slider Value');
    await user.clear(input);
    await user.type(input, '9');

    expect(screen.getByLabelText('Slider Control')).toHaveValue('9');
    expect(screen.getByRole('status')).toHaveTextContent('Current Slider Value: 9');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('accepts boundary values 0 and 10', async () => {
    const user = userEvent.setup();
    renderPage();

    const input = screen.getByLabelText('Slider Value');
    const slider = screen.getByLabelText('Slider Control');

    await user.clear(input);
    await user.type(input, '0');
    expect(slider).toHaveValue('0');
    expect(screen.getByRole('status')).toHaveTextContent('Current Slider Value: 0');

    await user.clear(input);
    await user.type(input, '10');
    expect(slider).toHaveValue('10');
    expect(screen.getByRole('status')).toHaveTextContent('Current Slider Value: 10');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('handles non-numeric, empty, and out-of-range inputs without breaking slider state', async () => {
    const user = userEvent.setup();
    renderPage();

    const input = screen.getByLabelText('Slider Value');
    const slider = screen.getByLabelText('Slider Control');

    await user.clear(input);
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a whole number between 0 and 10/i);
    expect(slider).toHaveValue('4');

    await user.type(input, 'abc');
    expect(screen.getByRole('alert')).toHaveTextContent(/valid whole number/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(slider).toHaveValue('4');

    // Typing '15' passes through valid '1' first, then rejects out-of-range '15' while keeping last valid value '1'
    await user.clear(input);
    await user.type(input, '15');
    expect(screen.getByRole('alert')).toHaveTextContent(/Value must be between 0 and 10/i);
    expect(slider).toHaveValue('1');

    // Recovering with valid value clears the error
    await user.clear(input);
    await user.type(input, '2');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(slider).toHaveValue('2');
    expect(screen.getByRole('status')).toHaveTextContent('Current Slider Value: 2');
  });
});

