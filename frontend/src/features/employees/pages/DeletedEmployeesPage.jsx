import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { restoreEmployee, searchDeletedEmployees } from '../api/employeeApi.js';
import EmployeeSearchBar from '../components/EmployeeSearchBar.jsx';
import EmployeeTable from '../components/EmployeeTable.jsx';

const PAGE_SIZE = 10;

export default function DeletedEmployeesPage() {
  const [draftName, setDraftName] = useState('');
  const [draftMobile, setDraftMobile] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ name: '', mobile: '' });
  const [page, setPage] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pageData, setPageData] = useState({
    content: [],
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  const [restoreTarget, setRestoreTarget] = useState(null);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    let cancelled = false;

    searchDeletedEmployees({
      name: appliedFilters.name,
      mobile: appliedFilters.mobile,
      page,
      size: PAGE_SIZE,
    })
      .then((data) => {
        if (!cancelled) {
          setPageData({
            content: Array.isArray(data?.content) ? data.content : [],
            page: data?.page ?? 0,
            size: data?.size ?? PAGE_SIZE,
            totalElements: data?.totalElements ?? 0,
            totalPages: data?.totalPages ?? 0,
            first: data?.first ?? true,
            last: data?.last ?? true,
          });
          setLoadError('');
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(error.message || 'Failed to load deleted employees.');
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
  }, [appliedFilters, page, refreshKey]);

  const handleSearch = () => {
    setIsLoading(true);
    setLoadError('');
    setPage(0);
    setAppliedFilters({ name: draftName, mobile: draftMobile });
  };

  const handleClear = () => {
    setIsLoading(true);
    setLoadError('');
    setDraftName('');
    setDraftMobile('');
    setPage(0);
    setAppliedFilters({ name: '', mobile: '' });
  };

  const handlePageChange = (nextPage) => {
    setIsLoading(true);
    setLoadError('');
    setPage(nextPage);
  };

  const handleConfirmRestore = async () => {
    if (!restoreTarget || isRestoring) {
      return;
    }

    const fullName = `${restoreTarget.firstName} ${restoreTarget.lastName}`;
    setIsRestoring(true);
    setFeedback({ variant: '', message: '' });

    try {
      await restoreEmployee(restoreTarget.id);
      setRestoreTarget(null);
      setFeedback({
        variant: 'success',
        message: `Employee "${fullName}" restored successfully.`,
      });
      setIsLoading(true);
      if (pageData.content.length === 1 && page > 0) {
        setPage((prev) => prev - 1);
      } else {
        setRefreshKey((prev) => prev + 1);
      }
    } catch (error) {
      setRestoreTarget(null);
      setFeedback({
        variant: 'danger',
        message: error.message || `Failed to restore employee "${fullName}".`,
      });
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Deleted Employees"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'Employee', to: '/employees' },
          { label: 'Deleted' },
        ]}
      />

      <div className="content-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0">Deleted Employee Records</h2>
          <Link to="/employees" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-arrow-left me-1" aria-hidden="true" />
            Active Employees
          </Link>
        </div>

        <EmployeeSearchBar
          name={draftName}
          mobile={draftMobile}
          onNameChange={setDraftName}
          onMobileChange={setDraftMobile}
          onSearch={handleSearch}
          onClear={handleClear}
          isLoading={isLoading}
        />

        {feedback.message && (
          <AlertBanner
            variant={feedback.variant}
            message={feedback.message}
            onClose={() => setFeedback({ variant: '', message: '' })}
          />
        )}

        {isLoading && <LoadingSpinner label="Loading deleted employees..." />}

        {!isLoading && loadError && (
          <AlertBanner variant="danger" message={loadError} />
        )}

        {!isLoading && !loadError && pageData.content.length === 0 && (
          <p className="text-muted mb-0">No deleted employees found.</p>
        )}

        {!isLoading && !loadError && pageData.content.length > 0 && (
          <>
            <EmployeeTable
              employees={pageData.content}
              mode="deleted"
              onRestore={(emp) => setRestoreTarget(emp)}
            />
            <Pagination
              page={pageData.page}
              totalPages={pageData.totalPages}
              totalElements={pageData.totalElements}
              first={pageData.first}
              last={pageData.last}
              onPageChange={handlePageChange}
              disabled={isLoading}
            />
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(restoreTarget)}
        title="Confirm Restore"
        message={
          restoreTarget
            ? `Are you sure you want to restore ${restoreTarget.firstName} ${restoreTarget.lastName}?`
            : ''
        }
        confirmLabel="Restore"
        confirmVariant="primary"
        isProcessing={isRestoring}
        onConfirm={handleConfirmRestore}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
}

