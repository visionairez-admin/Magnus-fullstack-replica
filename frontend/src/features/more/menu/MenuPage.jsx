import { useState } from 'react';
import MenuList from '../../../components/common/MenuList.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import TabsPanel from '../../../components/common/TabsPanel.jsx';
import { MENU_TABS, SINGLE_MENUS, SUB_MENUS } from './menuData.js';

export default function MenuPage() {
  const [activeTabId, setActiveTabId] = useState(MENU_TABS[0].id);
  const [selectedSingle, setSelectedSingle] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);
  const [expandedIds, setExpandedIds] = useState([]);

  const handleToggleExpand = (menuId) => {
    setExpandedIds((prev) =>
      prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId],
    );
  };

  const handleSelectSingle = (item) => {
    setSelectedSingle({ id: item.id, label: item.label });
  };

  const handleSelectSub = (item, parent) => {
    setSelectedSub({
      id: item.id,
      label: item.label,
      parentLabel: parent?.label || null,
    });
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Menu"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Menu' },
        ]}
      />

      <div className="content-card">
        <TabsPanel
          tabs={MENU_TABS}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          renderContent={(tab) => {
            if (tab.id === 'single-menus') {
              return (
                <div className="row g-4 align-items-start">
                  <div className="col-md-4 col-lg-3">
                    <MenuList
                      items={SINGLE_MENUS}
                      selectedId={selectedSingle?.id}
                      onSelectItem={handleSelectSingle}
                      ariaLabel="Single Menus"
                    />
                  </div>
                  <div className="col-md-8 col-lg-9">
                    <div className="p-3 border rounded bg-light" role="status" aria-live="polite">
                      {selectedSingle ? (
                        <span>
                          You Have Selected <strong>{selectedSingle.label}</strong> Menu Option.
                        </span>
                      ) : (
                        <span className="text-muted">Select a menu option.</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div className="row g-4 align-items-start">
                <div className="col-md-4 col-lg-3">
                  <MenuList
                    items={SUB_MENUS}
                    selectedId={selectedSub?.id}
                    expandedIds={expandedIds}
                    onSelectItem={handleSelectSub}
                    onToggleExpand={handleToggleExpand}
                    ariaLabel="Sub Menus"
                  />
                </div>
                <div className="col-md-8 col-lg-9">
                  <div className="p-3 border rounded bg-light" role="status" aria-live="polite">
                    {selectedSub ? (
                      <span>
                        You Have Selected{' '}
                        <strong>
                          {selectedSub.parentLabel ? `${selectedSub.parentLabel} > ` : ''}
                          {selectedSub.label}
                        </strong>{' '}
                        Menu Option.
                      </span>
                    ) : (
                      <span className="text-muted">Expand a menu and select a sub-menu option.</span>
                    )}
                  </div>
                </div>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}

