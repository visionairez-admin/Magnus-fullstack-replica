import { Link } from 'react-router-dom';

export default function PageHeader({ title, breadcrumbs = [] }) {
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <h1 className="h4 mb-0">{title}</h1>
      {breadcrumbs.length > 0 && (
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb mb-0 small">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <li
                  key={crumb.label}
                  className={`breadcrumb-item${isLast ? ' active' : ''}`}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {!isLast && crumb.to ? (
                    <Link to={crumb.to} className="text-decoration-none">
                      {crumb.icon && <i className={`bi ${crumb.icon} me-1`} aria-hidden="true" />}
                      {crumb.label}
                    </Link>
                  ) : (
                    <>
                      {crumb.icon && <i className={`bi ${crumb.icon} me-1`} aria-hidden="true" />}
                      {crumb.label}
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </div>
  );
}

