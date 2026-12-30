import { useRef, useState } from 'react';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import ModalDialog from '../../../components/common/ModalDialog.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import { IN_WINDOW_MODAL, POPUP_LINKS } from './popupData.js';

export default function PopupPage() {
  const inWindowButtonRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [popupWarning, setPopupWarning] = useState('');
  const [dialogResult, setDialogResult] = useState('');

  const openExternalPopup = (url, label) => {
    setPopupWarning('');
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) {
      setPopupWarning(
        `Popup window for "${label}" was blocked by the browser. Please allow popups for this site and try again.`,
      );
    }
  };

  const handleDuplicateTab = () => {
    openExternalPopup(window.location.href, 'Duplicate Tab');
  };

  const handleAlertBox = () => {
    window.alert('This is an alert Box!');
    setDialogResult('Alert Box was displayed.');
  };

  const handleConfirmBox = () => {
    const confirmed = window.confirm('Confirm Message Box');
    setDialogResult(confirmed ? 'Confirm Box: You pressed OK!' : 'Confirm Box: You pressed Cancel!');
  };

  const handlePromptBox = () => {
    const response = window.prompt('Enter your name:', '');
    if (response === null) {
      setDialogResult('Prompt Box: User cancelled the prompt.');
    } else if (response.trim() === '') {
      setDialogResult('Prompt Box: Submitted empty input.');
    } else {
      setDialogResult(`Prompt Box: Hello ${response.trim()}!`);
    }
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Popup"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Popup' },
        ]}
      />

      <div className="content-card">
        <h2 className="h5 mb-4">Popups</h2>

        {popupWarning && (
          <AlertBanner
            variant="warning"
            message={popupWarning}
            onClose={() => setPopupWarning('')}
          />
        )}

        <div className="row g-3 mb-4">
          {POPUP_LINKS.map((item) => (
            <div className="col-sm-6 col-md-4 col-lg-3" key={item.id}>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-100"
                onClick={(event) => {
                  event.preventDefault();
                  openExternalPopup(item.url, item.label);
                }}
              >
                {item.label}
              </a>
            </div>
          ))}

          <div className="col-sm-6 col-md-4 col-lg-3">
            <button
              type="button"
              className="btn btn-primary w-100"
              onClick={handleDuplicateTab}
            >
              Duplicate Tab
            </button>
          </div>

          <div className="col-sm-6 col-md-4 col-lg-3">
            <button
              ref={inWindowButtonRef}
              type="button"
              className="btn btn-primary w-100"
              onClick={() => setIsModalOpen(true)}
            >
              In Window Popup
            </button>
          </div>

          <div className="col-sm-6 col-md-4 col-lg-3">
            <button
              type="button"
              className="btn btn-primary w-100"
              onClick={handleAlertBox}
            >
              Alert Box
            </button>
          </div>

          <div className="col-sm-6 col-md-4 col-lg-3">
            <button
              type="button"
              className="btn btn-primary w-100"
              onClick={handleConfirmBox}
            >
              Confirm Box
            </button>
          </div>

          <div className="col-sm-6 col-md-4 col-lg-3">
            <button
              type="button"
              className="btn btn-primary w-100"
              onClick={handlePromptBox}
            >
              Prompt Box
            </button>
          </div>
        </div>

        <div className="p-3 border rounded bg-light" role="status" aria-live="polite">
          {dialogResult ? (
            <span>{dialogResult}</span>
          ) : (
            <span className="text-muted">
              Click a JavaScript dialog button (Alert Box, Confirm Box, Prompt Box) to see the result.
            </span>
          )}
        </div>
      </div>

      <ModalDialog
        isOpen={isModalOpen}
        title={IN_WINDOW_MODAL.title}
        onClose={() => setIsModalOpen(false)}
        triggerRef={inWindowButtonRef}
      >
        <h4 className="h6 fw-semibold">{IN_WINDOW_MODAL.bodyHeading}</h4>
        <p className="mb-0">{IN_WINDOW_MODAL.description}</p>
      </ModalDialog>
    </div>
  );
}

