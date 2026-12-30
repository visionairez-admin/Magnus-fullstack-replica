import { useCallback, useEffect, useRef, useState } from 'react';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import {
  ALLOWED_IMAGE_TYPES,
  listImages,
  MAX_IMAGE_SIZE_BYTES,
  resolveImageUrl,
  uploadImage,
} from './imageApi.js';

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImagesPage() {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  const fetchImages = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await listImages();
      setImages(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(error.message || 'Failed to load uploaded images.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listImages()
      .then((data) => {
        if (!cancelled) {
          setImages(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(error.message || 'Failed to load uploaded images.');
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

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setFeedback({ variant: '', message: '' });
    setSelectedFile(file);
    if (file && !fileName.trim()) {
      setFileName(file.name);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback({ variant: '', message: '' });

    if (!selectedFile) {
      setFeedback({ variant: 'danger', message: 'Please select an image file to upload.' });
      return;
    }

    if (selectedFile.size === 0) {
      setFeedback({ variant: 'danger', message: 'Selected file is empty.' });
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(selectedFile.type)) {
      setFeedback({
        variant: 'danger',
        message: 'Unsupported file type. Allowed types: PNG, JPEG, GIF, WEBP.',
      });
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE_BYTES) {
      setFeedback({ variant: 'danger', message: 'Image file must not exceed 5 MB.' });
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadImage({ file: selectedFile, fileName });
      setFeedback({
        variant: 'success',
        message: `Uploaded "${uploaded.fileName}" successfully.`,
      });
      setSelectedFile(null);
      setFileName('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await fetchImages();
    } catch (error) {
      setFeedback({
        variant: 'danger',
        message: error.message || 'Failed to upload image.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Uploading/Downloading Image"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Uploading/Downloading Image' },
        ]}
      />

      <div className="content-card mb-4">
        <form onSubmit={handleSubmit} noValidate>
          <div className="row g-3 align-items-end">
            <div className="col-md-5">
              <label htmlFor="image-file-input" className="form-label fw-semibold">
                Select File
              </label>
              <input
                ref={fileInputRef}
                id="image-file-input"
                type="file"
                className="form-control"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={handleFileChange}
              />
            </div>

            <div className="col-md-5">
              <label htmlFor="image-file-name" className="form-label fw-semibold">
                File Name
              </label>
              <input
                id="image-file-name"
                type="text"
                className="form-control"
                maxLength={255}
                placeholder="Optional display name"
                value={fileName}
                onChange={(event) => setFileName(event.target.value)}
              />
            </div>

            <div className="col-md-2 d-grid">
              <button type="submit" className="btn btn-success" disabled={isUploading}>
                {isUploading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <i className="bi bi-upload me-1" aria-hidden="true" />
                    Upload
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="form-text mt-2">
            Allowed formats: PNG, JPEG, GIF, WEBP (max 5 MB). If File Name is left blank, the
            original filename is used.
          </div>
        </form>

        {feedback.message && (
          <div className="mt-3">
            <AlertBanner
              variant={feedback.variant}
              message={feedback.message}
              onClose={() => setFeedback({ variant: '', message: '' })}
            />
          </div>
        )}
      </div>

      <div className="content-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 mb-0">List Of Images</h2>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={fetchImages}
            disabled={isLoading}
          >
            <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
            Refresh
          </button>
        </div>

        {isLoading && <LoadingSpinner label="Loading images..." />}

        {!isLoading && loadError && (
          <AlertBanner variant="danger" message={loadError} />
        )}

        {!isLoading && !loadError && images.length === 0 && (
          <p className="text-muted mb-0">No images uploaded yet.</p>
        )}

        {!isLoading && !loadError && images.length > 0 && (
          <div className="row g-3">
            {images.map((image) => {
              const contentUrl = resolveImageUrl(image.url);
              const downloadUrl = resolveImageUrl(image.downloadUrl);

              return (
                <div className="col-sm-6 col-md-4 col-lg-3" key={image.id}>
                  <div className="card h-100 magnus-image-card">
                    <a
                      href={contentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="magnus-image-thumb-link"
                      aria-label={`Open ${image.fileName}`}
                    >
                      <img
                        src={contentUrl}
                        alt={image.fileName}
                        className="card-img-top magnus-image-thumb"
                      />
                    </a>
                    <div className="card-body d-flex flex-column">
                      <h3 className="h6 card-title text-truncate mb-1" title={image.fileName}>
                        {image.fileName}
                      </h3>
                      <p className="small text-muted mb-3">
                        {formatFileSize(image.fileSize)}
                      </p>
                      <a
                        href={downloadUrl}
                        download
                        className="btn btn-outline-primary btn-sm mt-auto"
                        aria-label={`Download ${image.fileName}`}
                      >
                        <i className="bi bi-download me-1" aria-hidden="true" />
                        Download
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

