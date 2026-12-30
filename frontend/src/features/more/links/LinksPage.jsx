import PageHeader from '../../../components/common/PageHeader.jsx';
import {
  BROKEN_LINKS,
  IMAGE_LINKS,
  STATUS_CODE_LINKS,
  WORKING_LINKS,
} from './linksData.js';

export default function LinksPage() {
  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Links"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'More Links' },
        ]}
      />

      <div className="row g-4">
        <div className="col-md-6">
          <section className="content-card h-100" aria-labelledby="working-links-heading">
            <h2 id="working-links-heading" className="h5 mb-3">
              Working Links
            </h2>
            <div className="d-flex flex-wrap gap-3">
              {WORKING_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`fw-semibold ${link.variant}`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="col-md-6">
          <section className="content-card h-100" aria-labelledby="broken-links-heading">
            <h2 id="broken-links-heading" className="h5 mb-3">
              Broken Links
            </h2>
            <div className="d-flex flex-wrap gap-3">
              {BROKEN_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`fw-semibold ${link.variant}`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="col-12">
          <section className="content-card" aria-labelledby="image-links-heading">
            <h2 id="image-links-heading" className="h5 mb-3">
              Image Links
            </h2>
            <div className="d-flex flex-wrap gap-3 align-items-center">
              {IMAGE_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="magnus-image-link"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={180}
                    height={72}
                    className="rounded border"
                  />
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="col-12">
          <section className="content-card" aria-labelledby="status-codes-heading">
            <h2 id="status-codes-heading" className="h5 mb-3">
              Status Codes
            </h2>
            <div className="d-flex flex-wrap gap-3">
              {STATUS_CODE_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`fw-semibold ${link.variant}`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

