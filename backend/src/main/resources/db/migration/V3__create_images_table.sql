-- V3: Metadata table for uploaded images (actual bytes stored safely on local disk using generated filenames).

CREATE TABLE uploaded_images (
    id BIGSERIAL PRIMARY KEY,
    display_name VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL UNIQUE,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_uploaded_images_file_size CHECK (file_size > 0)
);

CREATE INDEX idx_uploaded_images_created_at ON uploaded_images (created_at DESC);

