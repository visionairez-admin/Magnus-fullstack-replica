import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';

export default function Header({ isSidebarOpen = false, onToggleSidebar }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="d-flex align-items-center gap-2">
        {onToggleSidebar && (
          <button
            type="button"
            className="btn btn-outline-light btn-sm d-md-none"
            aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isSidebarOpen}
            onClick={onToggleSidebar}
          >
            <i className={`bi ${isSidebarOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
          </button>
        )}
        <span className="fw-semibold">Magnus Replica</span>
      </div>

      <div className="d-flex align-items-center gap-3">
        {user && (
          <span className="small opacity-90 d-none d-sm-inline-flex align-items-center gap-1">
            <i className="bi bi-person-circle" aria-hidden="true" />
            <span>{user.displayName}</span>
            <span className="badge text-bg-light text-primary ms-1">{user.role}</span>
          </span>
        )}
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />
          Logout
        </button>
      </div>
    </header>
  );
}
