import { useState } from 'react';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import {
  CSS_ALERTS,
  CSS_BUTTONS,
  CSS_LABELS,
  CSS_LINKS,
  CSS_PROGRESS_BARS,
} from './cssPropertiesData.js';

export default function CssPropertiesPage() {
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  const handleDismissAlert = (alertId) => {
    setDismissedAlerts((prev) => (prev.includes(alertId) ? prev : [...prev, alertId]));
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Css Properties"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Css Properties' },
        ]}
      />

      <div className="row g-4">
        <div className="col-12">
          <section className="content-card" aria-labelledby="css-links-heading">
            <h2 id="css-links-heading" className="h5 mb-3">
              Links
            </h2>
            <div className="d-flex flex-wrap gap-3">
              {CSS_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`fw-semibold ${link.className}`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="col-md-6">
          <section className="content-card h-100" aria-labelledby="css-labels-heading">
            <h2 id="css-labels-heading" className="h5 mb-3">
              Labels
            </h2>
            <div className="d-flex flex-wrap gap-2">
              {CSS_LABELS.map((item) => (
                <span key={item.id} className={`badge ${item.className} px-2 py-1`}>
                  {item.label}
                </span>
              ))}
            </div>
          </section>
        </div>

        <div className="col-md-6">
          <section className="content-card h-100" aria-labelledby="css-buttons-heading">
            <h2 id="css-buttons-heading" className="h5 mb-3">
              Buttons
            </h2>
            <div className="d-flex flex-wrap gap-2">
              {CSS_BUTTONS.map((btn) => (
                <button key={btn.id} type="button" className={`btn ${btn.className}`}>
                  {btn.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="col-12">
          <section className="content-card" aria-labelledby="css-alerts-heading">
            <h2 id="css-alerts-heading" className="h5 mb-3">
              Alerts
            </h2>
            {CSS_ALERTS.filter((item) => !dismissedAlerts.includes(item.id)).map((item) => (
              <AlertBanner
                key={item.id}
                variant={item.variant}
                message={item.message}
                onClose={() => handleDismissAlert(item.id)}
              />
            ))}
          </section>
        </div>

        <div className="col-12">
          <section className="content-card" aria-labelledby="css-progress-heading">
            <h2 id="css-progress-heading" className="h5 mb-3">
              Progress Bars
            </h2>
            <div className="d-flex flex-column gap-3">
              {CSS_PROGRESS_BARS.map((bar) => (
                <div key={bar.id}>
                  <div className="progress" style={{ height: '1.25rem' }}>
                    <div
                      className={`progress-bar ${bar.barClass}`}
                      role="progressbar"
                      style={{ width: `${bar.value}%` }}
                      aria-valuenow={bar.value}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={bar.label}
                    >
                      {bar.value}%
                    </div>
                  </div>
                  <div className="small text-muted mt-1">{bar.label}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

