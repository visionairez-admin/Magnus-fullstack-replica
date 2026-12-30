import { useRef } from 'react';

export default function MenuList({
  items,
  selectedId,
  expandedIds = [],
  onSelectItem,
  onToggleExpand,
  ariaLabel,
}) {
  const containerRef = useRef(null);

  const getFocusableButtons = () => {
    if (!containerRef.current) {
      return [];
    }
    return Array.from(containerRef.current.querySelectorAll('button:not([disabled])'));
  };

  const handleKeyDown = (event, item, hasChildren, isExpanded) => {
    const buttons = getFocusableButtons();
    const currentIndex = buttons.indexOf(event.currentTarget);

    if (event.key === 'ArrowDown' && currentIndex !== -1) {
      event.preventDefault();
      buttons[(currentIndex + 1) % buttons.length]?.focus();
      return;
    }

    if (event.key === 'ArrowUp' && currentIndex !== -1) {
      event.preventDefault();
      buttons[(currentIndex - 1 + buttons.length) % buttons.length]?.focus();
      return;
    }

    if (event.key === 'Home' && buttons.length > 0) {
      event.preventDefault();
      buttons[0].focus();
      return;
    }

    if (event.key === 'End' && buttons.length > 0) {
      event.preventDefault();
      buttons[buttons.length - 1].focus();
      return;
    }

    if (hasChildren && event.key === 'ArrowRight' && !isExpanded) {
      event.preventDefault();
      onToggleExpand?.(item.id);
      return;
    }

    if (hasChildren && event.key === 'ArrowLeft' && isExpanded) {
      event.preventDefault();
      onToggleExpand?.(item.id);
    }
  };

  return (
    <nav aria-label={ariaLabel} ref={containerRef}>
      <ul className="list-group magnus-menu-list">
        {items.map((item) => {
          const hasChildren = Array.isArray(item.children) && item.children.length > 0;
          const isExpanded = hasChildren && expandedIds.includes(item.id);
          const isSelected = selectedId === item.id;
          const submenuId = `submenu-${item.id}`;

          return (
            <li key={item.id} className="list-group-item p-0 border-0">
              {hasChildren ? (
                <>
                  <button
                    type="button"
                    className={`magnus-menu-item magnus-menu-parent d-flex align-items-center justify-content-between w-100${
                      isExpanded ? ' is-expanded' : ''
                    }`}
                    aria-expanded={isExpanded}
                    aria-controls={submenuId}
                    onClick={() => onToggleExpand?.(item.id)}
                    onKeyDown={(event) => handleKeyDown(event, item, true, isExpanded)}
                  >
                    <span>{item.label}</span>
                    <i
                      className={`bi ${isExpanded ? 'bi-chevron-down' : 'bi-chevron-right'} small`}
                      aria-hidden="true"
                    />
                  </button>

                  {isExpanded && (
                    <ul id={submenuId} className="list-group magnus-submenu-list">
                      {item.children.map((child) => {
                        const isChildSelected = selectedId === child.id;
                        return (
                          <li key={child.id} className="list-group-item p-0 border-0">
                            <button
                              type="button"
                              className={`magnus-menu-item magnus-menu-child w-100 text-start${
                                isChildSelected ? ' active' : ''
                              }`}
                              aria-pressed={isChildSelected}
                              onClick={() => onSelectItem(child, item)}
                              onKeyDown={(event) => handleKeyDown(event, child, false, false)}
                            >
                              {child.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  className={`magnus-menu-item w-100 text-start${isSelected ? ' active' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectItem(item, null)}
                  onKeyDown={(event) => handleKeyDown(event, item, false, false)}
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

