import { useState } from 'react';
import AutocompleteInput from '../../../components/common/AutocompleteInput.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import TabsPanel from '../../../components/common/TabsPanel.jsx';
import { AUTOCOMPLETE_TABS, TAG_SUGGESTIONS } from './autocompleteData.js';

export default function AutocompletePage() {
  const [activeTabId, setActiveTabId] = useState(AUTOCOMPLETE_TABS[0].id);
  const [singleValue, setSingleValue] = useState('');
  const [multipleValues, setMultipleValues] = useState([]);

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Autocomplete"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Autocomplete' },
        ]}
      />

      <div className="content-card">
        <TabsPanel
          tabs={AUTOCOMPLETE_TABS}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          renderContent={(tab) => {
            if (tab.id === 'single-values') {
              return (
                <div>
                  <AutocompleteInput
                    id="autocomplete-single-tags"
                    label="Tags:"
                    options={TAG_SUGGESTIONS}
                    value={singleValue}
                    onChange={setSingleValue}
                    placeholder="Type a tag (e.g., Java)"
                  />
                </div>
              );
            }

            return (
              <div>
                <AutocompleteInput
                  id="autocomplete-multiple-tags"
                  label="Tags:"
                  multiple
                  options={TAG_SUGGESTIONS}
                  selectedValues={multipleValues}
                  onSelectedValuesChange={setMultipleValues}
                  placeholder="Type to add tags (e.g., Python)"
                />
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}

