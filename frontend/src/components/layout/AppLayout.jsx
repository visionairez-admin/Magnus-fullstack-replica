import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <div
        className={`magnus-sidebar-backdrop${mobileMenuOpen ? ' is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <Sidebar isOpen={mobileMenuOpen} onNavigate={() => setMobileMenuOpen(false)} />
      <div className="app-main">
        <Header
          isSidebarOpen={mobileMenuOpen}
          onToggleSidebar={() => setMobileMenuOpen((prev) => !prev)}
        />
        <main className="app-content">
          <Outlet />
        </main>
        <footer className="app-footer d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>Magnus Replica — Enterprise HR Portal</span>
          <span>Java 21 · Spring Boot 3.5 · React 19 · PostgreSQL</span>
        </footer>
      </div>
    </div>
  );
}
