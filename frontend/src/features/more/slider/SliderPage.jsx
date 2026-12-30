import { useState } from 'react';
import PageHeader from '../../../components/common/PageHeader.jsx';

// Implementation assumptions (original portal min/max/step were not verified):
const SLIDER_MIN = 0;
const SLIDER_MAX = 10;
const SLIDER_STEP = 1;
const INITIAL_SLIDER_VALUE = 4;

export default function SliderPage() {
  const [sliderValue, setSliderValue] = useState(INITIAL_SLIDER_VALUE);
  const [inputValue, setInputValue] = useState(String(INITIAL_SLIDER_VALUE));
  const [error, setError] = useState('');

  const handleSliderChange = (event) => {
    const nextValue = Number(event.target.value);
    setSliderValue(nextValue);
    setInputValue(String(nextValue));
    setError('');
  };

  const handleTextChange = (event) => {
    const raw = event.target.value;
    setInputValue(raw);

    const trimmed = raw.trim();
    if (trimmed === '') {
      setError(`Enter a whole number between ${SLIDER_MIN} and ${SLIDER_MAX}.`);
      return;
    }

    if (!/^-?\d+$/.test(trimmed)) {
      setError(`Please enter a valid whole number between ${SLIDER_MIN} and ${SLIDER_MAX}.`);
      return;
    }

    const parsed = Number(trimmed);
    if (parsed < SLIDER_MIN || parsed > SLIDER_MAX) {
      setError(`Value must be between ${SLIDER_MIN} and ${SLIDER_MAX}.`);
      return;
    }

    setSliderValue(parsed);
    setError('');
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Slider"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Slider' },
        ]}
      />

      <div className="content-card">
        <div className="row g-4 align-items-start">
          <div className="col-md-8 col-lg-6">
            <label htmlFor="magnus-slider" className="form-label fw-semibold">
              Slider Control
            </label>
            <input
              id="magnus-slider"
              type="range"
              className="form-range magnus-slider"
              min={SLIDER_MIN}
              max={SLIDER_MAX}
              step={SLIDER_STEP}
              value={sliderValue}
              onChange={handleSliderChange}
              aria-valuemin={SLIDER_MIN}
              aria-valuemax={SLIDER_MAX}
              aria-valuenow={sliderValue}
            />
            <div className="d-flex justify-content-between small text-muted mb-3">
              <span>{SLIDER_MIN}</span>
              <span>{SLIDER_MAX}</span>
            </div>

            <div className="mb-3">
              <label htmlFor="magnus-slider-input" className="form-label fw-semibold">
                Slider Value
              </label>
              <input
                id="magnus-slider-input"
                type="text"
                inputMode="numeric"
                className={`form-control magnus-slider-input${error ? ' is-invalid' : ''}`}
                value={inputValue}
                onChange={handleTextChange}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'magnus-slider-error' : undefined}
              />
              {error && (
                <div id="magnus-slider-error" className="invalid-feedback d-block" role="alert">
                  {error}
                </div>
              )}
            </div>

            <p className="mb-0 fw-semibold" role="status" aria-live="polite">
              Current Slider Value: {sliderValue}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

