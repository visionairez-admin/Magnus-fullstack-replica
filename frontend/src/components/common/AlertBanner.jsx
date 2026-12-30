export default function AlertBanner({ variant = 'info', message, onClose }) {
  if (!message) {
    return null;
  }

  return (
    <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={onClose}
        />
      )}
    </div>
  );
}

