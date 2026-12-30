import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { searchDeletedEmployees, searchEmployees } from '../employees/api/employeeApi.js';

export default function HomePage() {
  const [stats, setStats] = useState({
    activeCount: null,
    deletedCount: null,
    recentEmployees: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      searchEmployees({ page: 0, size: 5, sortBy: 'id', sortDir: 'desc' }),
      searchDeletedEmployees({ page: 0, size: 1 }),
    ])
      .then(([activePage, deletedPage]) => {
        if (!cancelled) {
          setStats({
            activeCount: activePage?.totalElements ?? 0,
            deletedCount: deletedPage?.totalElements ?? 0,
            recentEmployees: Array.isArray(activePage?.content) ? activePage.content : [],
          });
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(error.message || 'Unable to load dashboard statistics.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Welcome to Magnus Replica"
        breadcrumbs={[{ label: 'Home', icon: 'bi-speedometer2' }]}
      />

      {errorMessage && (
        <AlertBanner
          variant="warning"
          message={errorMessage}
          onClose={() => setErrorMessage('')}
        />
      )}

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="magnus-stat-card h-100 d-flex align-items-center gap-3">
            <div className="magnus-stat-icon bg-primary-subtle text-primary">
              <i className="bi bi-people-fill" aria-hidden="true" />
            </div>
            <div>
              <div className="small text-muted">Active Employees</div>
              <div className="fs-4 fw-bold" data-testid="stat-active-count">
                {isLoading ? '—' : (stats.activeCount ?? '—')}
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="magnus-stat-card h-100 d-flex align-items-center gap-3">
            <div className="magnus-stat-icon bg-danger-subtle text-danger">
              <i className="bi bi-trash3-fill" aria-hidden="true" />
            </div>
            <div>
              <div className="small text-muted">Deleted Employees</div>
              <div className="fs-4 fw-bold" data-testid="stat-deleted-count">
                {isLoading ? '—' : (stats.deletedCount ?? '—')}
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <Link to="/employees/new" className="text-decoration-none text-body d-block h-100">
            <div className="magnus-stat-card h-100 d-flex align-items-center gap-3">
              <div className="magnus-stat-icon bg-success-subtle text-success">
                <i className="bi bi-person-plus-fill" aria-hidden="true" />
              </div>
              <div>
                <div className="fw-semibold">Create Employee</div>
                <div className="small text-muted">Add a new employee record</div>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-sm-6 col-xl-3">
          <Link to="/employees" className="text-decoration-none text-body d-block h-100">
            <div className="magnus-stat-card h-100 d-flex align-items-center gap-3">
              <div className="magnus-stat-icon bg-info-subtle text-info">
                <i className="bi bi-search" aria-hidden="true" />
              </div>
              <div>
                <div className="fw-semibold">Search Employees</div>
                <div className="small text-muted">Filter, edit, or delete records</div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      <div className="content-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0">Recently Added Employees</h2>
          <div className="d-flex gap-2">
            <Link to="/employees/deleted" className="btn btn-outline-secondary btn-sm">
              View Deleted
            </Link>
            <Link to="/employees" className="btn btn-primary btn-sm">
              View All
            </Link>
          </div>
        </div>

        {isLoading && <LoadingSpinner label="Loading dashboard..." />}

        {!isLoading && !errorMessage && stats.recentEmployees.length === 0 && (
          <p className="text-muted mb-0">
            No active employees found yet. Use <strong>Create Employee</strong> to add the first record.
          </p>
        )}

        {!isLoading && stats.recentEmployees.length > 0 && (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email Id</th>
                  <th>Mobile No</th>
                  <th>Country</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="fw-medium">
                      {emp.firstName} {emp.lastName}
                    </td>
                    <td>{emp.email}</td>
                    <td>{emp.mobileNumber}</td>
                    <td>{emp.countryName || '—'}</td>
                    <td className="text-end">
                      <Link
                        to={`/employees/${emp.id}/edit`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
