import { useState } from 'react';
import PageHeader from '../../../components/common/PageHeader.jsx';
import TabsPanel from '../../../components/common/TabsPanel.jsx';
import { createInitialTabValues, MULTIPLE_TABS } from './tabsData.js';

export default function MultipleTabsPage() {
  const [activeTabId, setActiveTabId] = useState(MULTIPLE_TABS[0].id);
  const [values, setValues] = useState(createInitialTabValues);

  const handleInputChange = (fieldId, nextValue) => {
    setValues((prev) => ({
      ...prev,
      [fieldId]: nextValue,
    }));
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Tabs"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Tabs' },
        ]}
      />

      <div className="content-card">
        <TabsPanel
          tabs={MULTIPLE_TABS}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          renderContent={(tab) => (
            <div>
              <p className="mb-4 text-body">{tab.description}</p>
              <div className="row g-3">
                {tab.inputs.map((input) => (
                  <div className="col-md-6" key={input.id}>
                    <label htmlFor={input.id} className="form-label visually-hidden">
                      {tab.label} - {input.label}
                    </label>
                    <input
                      id={input.id}
                      name={input.name}
                      type="text"
                      className="form-control"
                      placeholder={input.placeholder}
                      value={values[input.id]}
                      onChange={(event) => handleInputChange(input.id, event.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}

