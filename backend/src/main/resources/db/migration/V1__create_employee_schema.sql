-- V1: Normalized schema for countries, cities, skills, employees, and employee_skills.
-- Enforces active-only unique email via PostgreSQL partial unique index.

CREATE TABLE countries (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cities (
    id BIGSERIAL PRIMARY KEY,
    country_id BIGINT NOT NULL REFERENCES countries (id),
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cities_country_name UNIQUE (country_id, name)
);

CREATE INDEX idx_cities_country_id ON cities (country_id);

CREATE TABLE skills (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employees (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    date_of_birth DATE NULL,
    gender VARCHAR(20) NOT NULL,
    address TEXT NULL,
    country_id BIGINT NULL REFERENCES countries (id),
    city_id BIGINT NULL REFERENCES cities (id),
    other_city BOOLEAN NOT NULL DEFAULT FALSE,
    other_city_name VARCHAR(100) NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_employees_gender CHECK (gender IN ('MALE', 'FEMALE')),
    CONSTRAINT chk_employees_other_city CHECK (
        (other_city = FALSE AND other_city_name IS NULL)
        OR (other_city = TRUE AND city_id IS NULL AND other_city_name IS NOT NULL AND BTRIM(other_city_name) <> '')
    ),
    CONSTRAINT chk_employees_deleted_at CHECK (
        (is_deleted = FALSE AND deleted_at IS NULL)
        OR (is_deleted = TRUE AND deleted_at IS NOT NULL)
    )
);

-- Active-only case-insensitive email uniqueness.
-- Soft-deleted rows are excluded so emails can be reused; restoring a conflicting row returns 409 Conflict.
CREATE UNIQUE INDEX uq_employees_email_active
    ON employees (LOWER(email))
    WHERE is_deleted = FALSE;

CREATE INDEX idx_employees_is_deleted ON employees (is_deleted);
CREATE INDEX idx_employees_mobile_active ON employees (mobile_number) WHERE is_deleted = FALSE;
CREATE INDEX idx_employees_country_id ON employees (country_id);
CREATE INDEX idx_employees_city_id ON employees (city_id);

CREATE TABLE employee_skills (
    employee_id BIGINT NOT NULL REFERENCES employees (id),
    skill_id BIGINT NOT NULL REFERENCES skills (id),
    PRIMARY KEY (employee_id, skill_id)
);

CREATE INDEX idx_employee_skills_skill_id ON employee_skills (skill_id);

