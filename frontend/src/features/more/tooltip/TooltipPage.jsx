import { useId, useState } from 'react';
import PageHeader from '../../../components/common/PageHeader.jsx';

// Implementation assumption: the original button's title attribute was empty, so this explanatory
// tooltip message is provided as a sensible assumption rather than verified original text.
const TOOLTIP_MESSAGE = 'Thank you for checking this tooltip before clicking the button.';

export default function TooltipPage() {
  const tooltipId = useId();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const isVisible = (isHovered || isFocused) && !isDismissed;

  const handleMouseEnter = () => {
    setIsDismissed(false);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsDismissed(false);
  };

  const handleFocus = () => {
    setIsDismissed(false);
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setIsDismissed(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && isVisible) {
      event.preventDefault();
      setIsDismissed(true);
    }
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Tooltip"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Tooltip' },
        ]}
      />

      <div className="content-card">
        <h2 className="h5 mb-4">Tooltips</h2>

        <div className="magnus-tooltip-wrapper d-inline-block position-relative">
          <button
            type="button"
            className="btn btn-primary"
            aria-describedby={isVisible ? tooltipId : undefined}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
          >
            Check the Tooltip Before You Click.
          </button>

          {isVisible && (
            <div
              id={tooltipId}
              role="tooltip"
              className="tooltip bs-tooltip-bottom show magnus-tooltip-bubble"
            >
              <div className="tooltip-arrow magnus-tooltip-arrow" />
              <div className="tooltip-inner">{TOOLTIP_MESSAGE}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

