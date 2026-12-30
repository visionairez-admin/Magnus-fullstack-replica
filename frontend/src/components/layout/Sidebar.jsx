import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Sidebar({ isOpen = false, onNavigate }) {
  const [employeeOpen, setEmployeeOpen] = useState(true);
  const [moreOpen, setMoreOpen] = useState(true);

  const handleLinkClick = () => {
    onNavigate?.();
  };

  return (
    <aside className={`app-sidebar${isOpen ? ' is-open' : ''}`}>
      <div className="d-flex align-items-center justify-content-between">
        <Link to="/" className="app-brand flex-grow-1" onClick={handleLinkClick}>
          <i className="bi bi-grid-1x2-fill me-2" aria-hidden="true" />
          Magnus Replica
        </Link>
        {onNavigate && (
          <button
            type="button"
            className="btn btn-link text-white d-md-none me-2"
            aria-label="Close sidebar"
            onClick={onNavigate}
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="py-2 flex-grow-1" aria-label="Main navigation">
        <NavLink to="/" end className="sidebar-nav-link" onClick={handleLinkClick}>
          <i className="bi bi-house-door" />
          <span>Home</span>
        </NavLink>

        <button
          type="button"
          className="sidebar-nav-link sidebar-section-btn justify-content-between"
          onClick={() => setEmployeeOpen((prev) => !prev)}
          aria-expanded={employeeOpen}
        >
          <span className="d-flex align-items-center gap-2">
            <i className="bi bi-people" />
            <span>Employee</span>
          </span>
          <i className={`bi ${employeeOpen ? 'bi-chevron-down' : 'bi-chevron-right'} small`} />
        </button>

        {employeeOpen && (
          <div onClick={handleLinkClick}>
            <NavLink to="/employees/new" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-person-plus" />
              <span>Create</span>
            </NavLink>
            <NavLink to="/employees" end className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-search" />
              <span>Search</span>
            </NavLink>
            <NavLink to="/employees/deleted" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-trash3" />
              <span>Deleted</span>
            </NavLink>
          </div>
        )}

        <button
          type="button"
          className="sidebar-nav-link sidebar-section-btn justify-content-between"
          onClick={() => setMoreOpen((prev) => !prev)}
          aria-expanded={moreOpen}
        >
          <span className="d-flex align-items-center gap-2">
            <i className="bi bi-grid" />
            <span>More</span>
          </span>
          <i className={`bi ${moreOpen ? 'bi-chevron-down' : 'bi-chevron-right'} small`} />
        </button>

        {moreOpen && (
          <div onClick={handleLinkClick}>
            <NavLink to="/more/tabs" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-window-stack" />
              <span>Multiple Tabs</span>
            </NavLink>
            <NavLink to="/more/menu" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-list-nested" />
              <span>Menu</span>
            </NavLink>
            <NavLink to="/more/autocomplete" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-input-cursor-text" />
              <span>Autocomplete</span>
            </NavLink>
            <NavLink to="/more/collapse" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-arrows-collapse" />
              <span>Collapsible Content</span>
            </NavLink>
            <NavLink to="/more/images" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-images" />
              <span>Images</span>
            </NavLink>
            <NavLink to="/more/slider" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-sliders" />
              <span>Slider</span>
            </NavLink>
            <NavLink to="/more/tooltip" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-chat-square-text" />
              <span>Tooltips</span>
            </NavLink>
            <NavLink to="/more/popup" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-window" />
              <span>Popups</span>
            </NavLink>
            <NavLink to="/more/links" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-link-45deg" />
              <span>Links</span>
            </NavLink>
            <NavLink to="/more/css-properties" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-palette" />
              <span>CSS Properties</span>
            </NavLink>
            <NavLink to="/more/iframe" className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-window-sidebar" />
              <span>iFrames</span>
            </NavLink>
            <NavLink to="/more" end className="sidebar-nav-link sidebar-sublink">
              <i className="bi bi-collection" />
              <span>Overview</span>
            </NavLink>
          </div>
        )}
      </nav>
    </aside>
  );
}

