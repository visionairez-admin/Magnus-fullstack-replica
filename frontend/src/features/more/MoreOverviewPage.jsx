import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader.jsx';

const MORE_MODULES = [
  { to: '/more/tabs', title: 'Multiple Tabs', icon: 'bi-window-stack', desc: 'Three-tab layout with persistent input state.' },
  { to: '/more/menu', title: 'Menu', icon: 'bi-list-nested', desc: 'Single menus and expandable sub-menus.' },
  { to: '/more/autocomplete', title: 'Autocomplete', icon: 'bi-input-cursor-text', desc: 'Single and multiple tag suggestions.' },
  { to: '/more/collapse', title: 'Collapsible Content', icon: 'bi-arrows-collapse', desc: 'Single and multiple accordion panels.' },
  { to: '/more/images', title: 'Images', icon: 'bi-images', desc: 'Multipart image upload, preview, and download.' },
  { to: '/more/slider', title: 'Slider', icon: 'bi-sliders', desc: 'Synchronized range slider and numeric input.' },
  { to: '/more/tooltip', title: 'Tooltips', icon: 'bi-chat-square-text', desc: 'Hover and keyboard-accessible tooltip.' },
  { to: '/more/popup', title: 'Popups', icon: 'bi-window', desc: 'External popups, in-window modal, and JS dialogs.' },
  { to: '/more/links', title: 'Links', icon: 'bi-link-45deg', desc: 'Working, broken, image, and status code links.' },
  { to: '/more/css-properties', title: 'CSS Properties', icon: 'bi-palette', desc: 'Links, labels, buttons, alerts, and progress bars.' },
  { to: '/more/iframe', title: 'iFrames', icon: 'bi-window-sidebar', desc: 'Responsive sandboxed embedded frames.' },
];

export default function MoreOverviewPage() {
  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="More Modules"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More' },
        ]}
      />

      <div className="content-card">
        <p className="text-muted mb-4">
          All 11 modules under the More menu are implemented and accessible below.
        </p>
        <div className="row g-3">
          {MORE_MODULES.map((mod) => (
            <div className="col-sm-6 col-lg-4" key={mod.to}>
              <Link to={mod.to} className="text-decoration-none text-body d-block h-100">
                <div className="magnus-stat-card h-100 d-flex align-items-start gap-3">
                  <div className="magnus-stat-icon bg-primary-subtle text-primary">
                    <i className={`bi ${mod.icon}`} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="h6 fw-semibold mb-1">{mod.title}</h2>
                    <p className="small text-muted mb-0">{mod.desc}</p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

