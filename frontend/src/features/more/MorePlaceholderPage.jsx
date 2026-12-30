export default function MorePlaceholderPage({ title, subtitle, icon = 'bi-grid' }) {
  return (
    <div className="content-card">
      <div className="d-flex align-items-start gap-3">
        <i className={`bi ${icon} fs-3 text-primary`} />
        <div>
          <h1 className="h4 mb-1">{title}</h1>
          <p className="text-muted mb-0">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

