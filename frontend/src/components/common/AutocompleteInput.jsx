import { useEffect, useId, useMemo, useRef, useState } from 'react';

export default function AutocompleteInput({
  id,
  label,
  options,
  multiple = false,
  value = '',
  selectedValues = [],
  onChange,
  onSelectedValuesChange,
  placeholder = 'Start typing...',
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = `${inputId}-listbox`;
  const containerRef = useRef(null);

  const [query, setQuery] = useState(multiple ? '' : value);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const inputValue = multiple ? query : value;

  const selectedLookup = useMemo(
    () => new Set(selectedValues.map((item) => item.toLowerCase())),
    [selectedValues],
  );

  const filteredOptions = useMemo(() => {
    const trimmed = inputValue.trim().toLowerCase();
    if (!trimmed) {
      return [];
    }
    return options.filter((option) => {
      const lower = option.toLowerCase();
      if (multiple && selectedLookup.has(lower)) {
        return false;
      }
      return lower.includes(trimmed);
    });
  }, [inputValue, multiple, options, selectedLookup]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showDropdown = isOpen && inputValue.trim().length > 0;
  const activeOptionId =
    showDropdown && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  const handleSelect = (option) => {
    if (multiple) {
      const normalized = option.toLowerCase();
      if (!selectedLookup.has(normalized)) {
        onSelectedValuesChange?.([...selectedValues, option]);
      }
      setQuery('');
    } else {
      onChange?.(option);
      setQuery(option);
    }
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleRemove = (itemToRemove) => {
    onSelectedValuesChange?.(selectedValues.filter((item) => item !== itemToRemove));
  };

  const handleInputChange = (event) => {
    const nextValue = event.target.value;
    if (multiple) {
      setQuery(nextValue);
    } else {
      onChange?.(nextValue);
    }
    setIsOpen(nextValue.trim().length > 0);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      if (showDropdown) {
        event.preventDefault();
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      if (filteredOptions.length === 0) {
        return;
      }
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % filteredOptions.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      if (filteredOptions.length === 0) {
        return;
      }
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(filteredOptions.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev <= 0 ? filteredOptions.length - 1 : prev - 1));
      }
      return;
    }

    if (event.key === 'Enter' && showDropdown && filteredOptions.length > 0) {
      event.preventDefault();
      const targetIndex = highlightedIndex >= 0 ? highlightedIndex : 0;
      handleSelect(filteredOptions[targetIndex]);
    }
  };

  return (
    <div ref={containerRef} className="position-relative">
      <div className="row align-items-center g-2">
        <label htmlFor={inputId} className="col-sm-2 col-md-1 col-form-label fw-semibold">
          {label}
        </label>
        <div className="col-sm-10 col-md-6 position-relative">
          <input
            id={inputId}
            type="text"
            role="combobox"
            className="form-control"
            autoComplete="off"
            placeholder={placeholder}
            value={inputValue}
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            onChange={handleInputChange}
            onFocus={() => {
              if (inputValue.trim().length > 0) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
          />

          {showDropdown && (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={`${label} suggestions`}
              className="list-group magnus-autocomplete-list shadow-sm"
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => {
                  const isHighlighted = index === highlightedIndex;
                  return (
                    <li
                      key={option}
                      id={`${listboxId}-option-${index}`}
                      role="option"
                      aria-selected={isHighlighted}
                      className={`list-group-item list-group-item-action magnus-autocomplete-option${
                        isHighlighted ? ' active' : ''
                      }`}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => handleSelect(option)}
                    >
                      {option}
                    </li>
                  );
                })
              ) : (
                <li className="list-group-item text-muted small">No matching options</li>
              )}
            </ul>
          )}
        </div>
      </div>

      {multiple && selectedValues.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mt-3" aria-label="Selected tags">
          {selectedValues.map((item) => (
            <span
              key={item}
              className="badge rounded-pill text-bg-primary d-inline-flex align-items-center gap-1 px-3 py-2 fw-normal"
            >
              <span>{item}</span>
              <button
                type="button"
                className="btn-close btn-close-white ms-1 magnus-chip-remove"
                aria-label={`Remove ${item}`}
                onClick={() => handleRemove(item)}
              />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

