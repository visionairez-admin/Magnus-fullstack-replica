# Magnus Replica

A full-stack enterprise HR & test-automation practice portal replicating the JALA Technologies Magnus application. Built with **Java 21**, **Spring Boot 3.5**, **Spring Security**, **Spring Data JPA**, **Flyway**, **PostgreSQL**, **React 19**, **Vite**, and **Bootstrap 5**.

---

## Main Features

- **Authentication & Session Security (`/login`, `/admin-login`, `/forgot-password`)**:
  - JALA Academy-inspired login & admin login flows with `BCryptPasswordEncoder` password hashing and stateless HMAC-SHA256 signed `HttpOnly` cookie sessions (`MAGNUS_AUTH_TOKEN`).
  - **Remember Me** (persistent cookie + remembered email), show/hide password toggle, inline validation, expired-session detection, protected routes, and logout.
- **Dashboard (`/`)**:
  - Live backend counts for **Active Employees** and **Deleted Employees**, quick actions for Create/Search, and **Recently Added Employees**.
- **Complete Employee CRUD (`/employees`, `/employees/new`, `/employees/:id/edit`, `/employees/deleted`)**:
  - Create, Search (by Name and Mobile No), Server-Side Pagination (`First`, `Previous`, `Next`, `Last`), Edit, Soft Delete (`is_deleted`), and Deleted Employees View & Restore (`PATCH /api/v1/employees/{id}/restore`).
  - Normalized `countries`, `cities`, `skills`, and `employee_skills` tables, plus PostgreSQL active-only email uniqueness (`409 Conflict` on duplicate/restore collision).
- **All 11 More Menu Modules (`/more` & `/more/*`)**:
  1. **Multiple Tabs** (`/more/tabs`)
  2. **Menu** (`/more/menu`)
  3. **Autocomplete** (`/more/autocomplete`)
  4. **Collapsible Content** (`/more/collapse`)
  5. **Images** (`/more/images` — full-stack multipart upload, PostgreSQL metadata, safe local storage, download)
  6. **Slider** (`/more/slider`)
  7. **Tooltips** (`/more/tooltip`)
  8. **Popups** (`/more/popup`)
  9. **Links** (`/more/links`)
  10. **CSS Properties** (`/more/css-properties`)
  11. **iFrames** (`/more/iframe`)

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, JavaScript (`.jsx`), React Router, Axios, Bootstrap 5, Bootstrap Icons |
| Backend | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA / Hibernate, Jakarta Validation |
| Database & Migrations | PostgreSQL, Flyway (`V1`–`V3` SQL migrations, `ddl-auto: validate`) |
| API Docs | Springdoc OpenAPI / Swagger UI |
| Testing & Tooling | JUnit 5, Mockito, MockMvc, Vitest, React Testing Library, ESLint, Maven Wrapper (`mvnw`) |

---

## Architecture Overview

- **Backend (`backend/`)**: Feature-packaged layered architecture (`auth/`, `employee/`, `location/`, `skill/`, `image/`, `common/`). Controllers accept/return explicit DTOs, Services own business rules and `@Transactional` boundaries, and `GlobalExceptionHandler` normalizes `400`/`401`/`403`/`404`/`409`/`413`/`500` responses.
- **Frontend (`frontend/`)**: Feature-sliced React SPA (`features/auth`, `features/home`, `features/employees`, `features/more/*`) with shared layout (`AppLayout`, responsive `Sidebar`, `Header`) and reusable UI primitives (`PageHeader`, `TabsPanel`, `MenuList`, `AutocompleteInput`, `AccordionPanel`, `ModalDialog`, `ConfirmModal`, `Pagination`, `AlertBanner`).

---

## Project Folder Structure

```text
magnus-replica/
├── .gitignore
├── README.md
├── docs/
│   ├── architecture.md
│   └── magnus-verification.md
├── backend/
│   ├── mvnw / mvnw.cmd
│   ├── pom.xml
│   ├── .env.example
│   └── src/
│       ├── main/java/com/magnusreplica/
│       │   ├── auth/
│       │   ├── common/
│       │   ├── employee/
│       │   ├── image/
│       │   ├── location/
│       │   └── skill/
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/
│       └── test/java/com/magnusreplica/
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/
        ├── features/
        ├── services/
        └── styles/
```

---

## Prerequisites

- **Java 21+**
- **PostgreSQL**
- **Node.js 20+** and **npm**
- Maven is bundled via the Maven Wrapper (`backend/mvnw.cmd` on Windows, `backend/mvnw` on macOS/Linux).

---

## Database Setup

Create the PostgreSQL database before starting the backend:

```sql
CREATE DATABASE magnus_db;
```

Flyway automatically runs `V1__create_employee_schema.sql`, `V2__seed_reference_data.sql`, and `V3__create_images_table.sql` on startup (`spring.jpa.hibernate.ddl-auto: validate`).

---

## Environment Variable Configuration

See `backend/.env.example` and `frontend/.env.example`. Never commit real credentials or `.env` files.

### Backend Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `SERVER_PORT` | `8080` | Backend HTTP port |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `magnus_db` | PostgreSQL database name |
| `DB_USERNAME` | *(required)* | PostgreSQL username |
| `DB_PASSWORD` | *(required)* | PostgreSQL password |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend origins |
| `IMAGE_STORAGE_DIR` | `uploads/images` | Local directory for uploaded images |
| `AUTH_TOKEN_SECRET` | *(random per boot if unset)* | HMAC-SHA256 secret (32+ chars recommended) |
| `AUTH_COOKIE_SECURE` | `false` | Set `true` behind HTTPS |
| `DEMO_USER_EMAIL` | *(empty)* | Demo user email (e.g., `training@jalaacademy.com`) |
| `DEMO_USER_PASSWORD` | *(empty)* | Demo user password (plaintext or BCrypt hash) |
| `ADMIN_USER_EMAIL` | *(empty)* | Admin login email |
| `ADMIN_USER_PASSWORD` | *(empty)* | Admin login password (plaintext or BCrypt hash) |

---

## Running Locally

### 1. Start the Backend

```powershell
cd backend
$env:DB_USERNAME = "<your-postgres-username>"
$env:DB_PASSWORD = "<your-postgres-password>"
$env:AUTH_TOKEN_SECRET = "<random-secret-at-least-32-chars>"
$env:DEMO_USER_EMAIL = "training@jalaacademy.com"
$env:DEMO_USER_PASSWORD = "<your-demo-password>"
$env:ADMIN_USER_EMAIL = "admin@jalaacademy.com"
$env:ADMIN_USER_PASSWORD = "<your-admin-password>"
.\mvnw.cmd spring-boot:run
```

- **API Base URL**: `http://localhost:8080/api/v1`
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`

### 2. Start the Frontend

```powershell
cd frontend
npm install
npm run dev
```

- **App URL**: `http://localhost:5173` (Vite proxies `/api` to `http://localhost:8080`).

---

## Test Execution Commands

### Backend
```powershell
cd backend
.\mvnw.cmd -B clean test
```

### Frontend
```powershell
cd frontend
npm test
npm run lint
npm run build
```
