import { useEffect, useRef, useState } from 'react';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import { IFRAME_FALLBACK_TEXT, IFRAME_ITEMS } from './iframesData.js';

function IframeCard({ frame }) {
  const iframeRef = useRef(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const node = iframeRef.current;
    if (!node) {
      return undefined;
    }

    const handleError = () => setHasFailed(true);
    node.addEventListener('error', handleError);
    return () => node.removeEventListener('error', handleError);
  }, []);

  return (
    <div className="col-12 col-lg-4">
      <section aria-labelledby={`${frame.id}-heading`} className="h-100 d-flex flex-column">
        <h3 id={`${frame.id}-heading`} className="h6 fw-semibold mb-2">
          {frame.title}
        </h3>

        {hasFailed ? (
          <AlertBanner
            variant="warning"
            message={`${frame.title} content is unavailable or blocked.`}
          />
        ) : (
          <div className="ratio ratio-16x9 magnus-iframe-container">
            <iframe
              ref={iframeRef}
              title={frame.title}
              srcDoc={frame.srcDoc}
              sandbox=""
              loading="lazy"
              className="magnus-iframe-frame"
            >
              {IFRAME_FALLBACK_TEXT}
            </iframe>
          </div>
        )}
      </section>
    </div>
  );
}

export default function IframesPage() {
  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="iFrames"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More iFrames' },
        ]}
      />

      <div className="content-card">
        <h2 className="h5 mb-4">Iframes</h2>

        <div className="row g-4">
          {IFRAME_ITEMS.map((frame) => (
            <IframeCard key={frame.id} frame={frame} />
          ))}
        </div>
      </div>
    </div>
  );
}
