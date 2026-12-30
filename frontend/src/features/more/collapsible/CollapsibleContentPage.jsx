import { useState } from 'react';
import AccordionPanel from '../../../components/common/AccordionPanel.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import TabsPanel from '../../../components/common/TabsPanel.jsx';
import { COLLAPSIBLE_ITEMS, COLLAPSIBLE_TABS } from './collapsibleData.js';

export default function CollapsibleContentPage() {
  const [activeTabId, setActiveTabId] = useState(COLLAPSIBLE_TABS[0].id);
  const [singleExpandedId, setSingleExpandedId] = useState(null);
  const [multipleExpandedIds, setMultipleExpandedIds] = useState([]);

  const handleToggleSingle = (itemId) => {
    setSingleExpandedId((prev) => (prev === itemId ? null : itemId));
  };

  const handleToggleMultiple = (itemId) => {
    setMultipleExpandedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Collapsible Content"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Collapsible Content' },
        ]}
      />

      <div className="content-card">
        <TabsPanel
          tabs={COLLAPSIBLE_TABS}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          renderContent={(tab) => {
            if (tab.id === 'single-collapse') {
              return (
                <AccordionPanel
                  idPrefix="single"
                  items={COLLAPSIBLE_ITEMS}
                  expandedIds={singleExpandedId ? [singleExpandedId] : []}
                  onToggle={handleToggleSingle}
                />
              );
            }

            return (
              <AccordionPanel
                idPrefix="multiple"
                items={COLLAPSIBLE_ITEMS}
                expandedIds={multipleExpandedIds}
                onToggle={handleToggleMultiple}
              />
            );
          }}
        />
      </div>
    </div>
  );
}

