import ModalDialog from './ModalDialog.jsx';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  return (
    <ModalDialog
      isOpen={isOpen}
      title={title}
      onClose={isProcessing ? () => {} : onCancel}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-${confirmVariant}`}
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                Processing...
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </>
      }
    >
      <p className="mb-0">{message}</p>
    </ModalDialog>
  );
}

