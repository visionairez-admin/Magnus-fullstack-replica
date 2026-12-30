export default function Pagination({
  page,
  totalPages,
  totalElements,
  first,
  last,
  onPageChange,
  disabled = false,
}) {
  const safeTotalPages = Math.max(totalPages, 1);
  const isFirst = first || page <= 0;
  const isLast = last || page >= safeTotalPages - 1;

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
      <span className="small text-muted">
        Page {page + 1} of {safeTotalPages} ({totalElements} {totalElements === 1 ? 'record' : 'records'})
      </span>

      <nav aria-label="Pagination">
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item${isFirst || disabled ? ' disabled' : ''}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(0)}
              disabled={isFirst || disabled}
            >
              First
            </button>
          </li>
          <li className={`page-item${isFirst || disabled ? ' disabled' : ''}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(page - 1)}
              disabled={isFirst || disabled}
            >
              Previous
            </button>
          </li>
          <li className="page-item active" aria-current="page">
            <span className="page-link">{page + 1}</span>
          </li>
          <li className={`page-item${isLast || disabled ? ' disabled' : ''}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(page + 1)}
              disabled={isLast || disabled}
            >
              Next
            </button>
          </li>
          <li className={`page-item${isLast || disabled ? ' disabled' : ''}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(safeTotalPages - 1)}
              disabled={isLast || disabled}
            >
              Last
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

