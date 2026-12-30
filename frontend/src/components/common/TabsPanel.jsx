export default function TabsPanel({ tabs, activeTabId, onTabChange, renderContent }) {
  const handleKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      onTabChange(nextTab.id);
      const nextButton = document.getElementById(`tab-${nextTab.id}`);
      nextButton?.focus();
    }
  };

  return (
    <div>
      <ul className="nav nav-tabs magnus-tabs" role="tablist">
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTabId;
          return (
            <li className="nav-item" role="presentation" key={tab.id}>
              <button
                type="button"
                id={`tab-${tab.id}`}
                role="tab"
                className={`nav-link${isActive ? ' active' : ''}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onTabChange(tab.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {tab.label}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="tab-content magnus-tab-content border border-top-0 rounded-bottom p-4 bg-white">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              id={`panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              hidden={!isActive}
            >
              {renderContent(tab, isActive)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

