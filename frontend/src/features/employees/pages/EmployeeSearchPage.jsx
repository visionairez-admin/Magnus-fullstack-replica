import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { searchEmployees, softDeleteEmployee } from '../api/employeeApi.js';
import EmployeeSearchBar from '../components/EmployeeSearchBar.jsx';
import EmployeeTable from '../components/EmployeeTable.jsx';

const PAGE_SIZE = 10;

export default function EmployeeSearchPage() {
  const location = useLocation();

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
  const [feedback, setFeedback] = useState(() =>
    location.state?.successMessage
      ? { variant: 'success', message: location.state.successMessage }
      : { variant: '', message: '' },
  );

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    searchEmployees({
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
          setLoadError(error.message || 'Failed to load employees.');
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) {
      return;
    }

    const fullName = `${deleteTarget.firstName} ${deleteTarget.lastName}`;
    setIsDeleting(true);
    setFeedback({ variant: '', message: '' });

    try {
      await softDeleteEmployee(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback({
        variant: 'success',
        message: `Employee "${fullName}" deleted successfully.`,
      });
      setIsLoading(true);
      if (pageData.content.length === 1 && page > 0) {
        setPage((prev) => prev - 1);
      } else {
        setRefreshKey((prev) => prev + 1);
      }
    } catch (error) {
      setDeleteTarget(null);
      setFeedback({
        variant: 'danger',
        message: error.message || `Failed to delete employee "${fullName}".`,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Employee"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'Employee' },
          { label: 'Search' },
        ]}
      />

      <div className="content-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0">Search Employee</h2>
          <Link to="/employees/new" className="btn btn-primary btn-sm">
            <i className="bi bi-person-plus me-1" aria-hidden="true" />
            Add Employee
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

        {isLoading && <LoadingSpinner label="Loading employees..." />}

        {!isLoading && loadError && (
          <AlertBanner variant="danger" message={loadError} />
        )}

        {!isLoading && !loadError && pageData.content.length === 0 && (
          <p className="text-muted mb-0">No employees found.</p>
        )}

        {!isLoading && !loadError && pageData.content.length > 0 && (
          <>
            <EmployeeTable
              employees={pageData.content}
              mode="active"
              onDelete={(emp) => setDeleteTarget(emp)}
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
        isOpen={Boolean(deleteTarget)}
        title="Confirm Delete"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.firstName} ${deleteTarget.lastName}?`
            : ''
        }
        confirmLabel="Delete"
        confirmVariant="danger"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

