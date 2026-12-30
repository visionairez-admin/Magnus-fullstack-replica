import { useRef } from 'react';

export default function AccordionPanel({ idPrefix, items, expandedIds, onToggle }) {
  const containerRef = useRef(null);

  const handleKeyDown = (event) => {
    const buttons = containerRef.current
      ? Array.from(containerRef.current.querySelectorAll('.accordion-button'))
      : [];
    const currentIndex = buttons.indexOf(event.currentTarget);
    if (currentIndex === -1 || buttons.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      buttons[(currentIndex + 1) % buttons.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      buttons[(currentIndex - 1 + buttons.length) % buttons.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      buttons[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      buttons[buttons.length - 1]?.focus();
    }
  };

  return (
    <div className="accordion magnus-accordion" ref={containerRef}>
      {items.map((item) => {
        const isExpanded = expandedIds.includes(item.id);
        const headingId = `${idPrefix}-heading-${item.id}`;
        const panelId = `${idPrefix}-panel-${item.id}`;

        return (
          <div className="accordion-item" key={item.id}>
            <h2 className="accordion-header" id={headingId}>
              <button
                type="button"
                className={`accordion-button${isExpanded ? '' : ' collapsed'}`}
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => onToggle(item.id)}
                onKeyDown={handleKeyDown}
              >
                <i
                  className={`bi ${isExpanded ? 'bi-dash-square' : 'bi-plus-square'} me-2 text-primary`}
                  aria-hidden="true"
                />
                <span>{item.heading}</span>
              </button>
            </h2>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headingId}
              className={`accordion-collapse collapse${isExpanded ? ' show' : ''}`}
              hidden={!isExpanded}
            >
              <div className="accordion-body">
                {Array.isArray(item.paragraphs) && item.paragraphs.length > 0 ? (
                  item.paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className={index === item.paragraphs.length - 1 ? 'mb-0' : 'mb-2'}
                    >
                      {paragraph}
                    </p>
                  ))
                ) : item.content ? (
                  <p className="mb-0">{item.content}</p>
                ) : (
                  <p className="mb-0 text-muted fst-italic">
                    Original explanatory text has not been recorded in{' '}
                    <code>docs/magnus-verification.md</code> yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

