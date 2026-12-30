# Magnus Replica — Architecture & Phase 1 Plan (Approved Rev. 2)

> Status: **Phase 1 Approved & Scaffolded**  
> Employee/Skill Flyway migrations (`V1__...sql`, `V2__...sql`) are intentionally **held** until live verification of `magnus.jalatechnologies.com` is recorded in `docs/magnus-verification.md`.

---

## 1. Project Structure

```text
magnus-replica/
├── .gitignore
├── docs/
│   ├── architecture.md
│   └── magnus-verification.md
├── backend/
│   ├── .mvn/wrapper/maven-wrapper.properties
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   ├── .env.example
│   └── src/main/
│       ├── java/com/magnusreplica/
│       │   ├── MagnusReplicaApplication.java
│       │   └── common/
│       │       ├── config/        (CorsConfig, JpaAuditingConfig, OpenApiConfig)
│       │       ├── dto/           (ErrorResponse, PageResponse)
│       │       ├── entity/        (BaseAuditableEntity)
│       │       └── exception/     (GlobalExceptionHandler, ResourceNotFoundException, DuplicateResourceException)
│       └── resources/
│           ├── application.yml
│           └── db/migration/      (Empty until live Magnus verification completes)
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    ├── eslint.config.js
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles/                (theme.css, custom.css)
        ├── services/              (apiClient.js)
        ├── components/
        │   ├── layout/            (AppLayout, Header, Sidebar)
        │   └── common/            (LoadingSpinner, AlertBanner)
        └── features/
            ├── home/              (HomePage)
            └── more/              (MorePlaceholderPage)
```

---

## 2. Locked Technology Stack

| Layer | Technology |
| --- | --- |
| Backend Runtime | Java 21 target (`<release>21</release>`) |
| Backend Framework | Spring Boot `3.5.16` |
| Persistence | Spring Data JPA + Hibernate (`ddl-auto: validate`) |
| Migrations | Flyway (`flyway-core` + `flyway-database-postgresql`) |
| API Docs | `springdoc-openapi-starter-webmvc-ui` `2.8.17` (Swagger UI) |
| Build Tool | Maven Wrapper `3.3.4` (`mvnw.cmd` / `mvnw`, Apache Maven `3.9.16`) |
| Database | PostgreSQL (`magnus_db`), credentials strictly via environment variables |
| Frontend | React `19.3.1` (`.jsx`), Vite `8.4.6`, React Router `7.18.8`, Axios `1.23.0` |
| Styling | Bootstrap `5.3.9`, Bootstrap Icons `1.13.2`, Custom CSS |

---

## 3. High-Level Architecture

```mermaid
flowchart LR
    User["User (Browser)"] --> FE["React SPA (.jsx / Vite / Bootstrap / Custom CSS)"]
    FE -->|"REST JSON (/api/v1/...)"| API["Spring Boot API (Java 21 / Maven Wrapper)"]
    subgraph BackendLayers["Backend Layered Architecture"]
        direction TB
        C["Controller Layer (REST, Validation, DTOs)"] --> S["Service Layer (Business Logic, Transactions, Soft Delete)"]
        S --> R["Repository Layer (Spring Data JPA + Specifications)"]
    end
    API --- BackendLayers
    R -->|"JDBC / Hibernate (ddl-auto=validate)"| DB[("PostgreSQL 18 (magnus_db)")]
    FW["Flyway SQL Migrations"] -.->|"Schema Versioning"| DB
```

### Core Architectural Decisions
1. **Soft Delete (`is_deleted` / `isDeleted`)**:
   - Normal reads/searches exclude deleted records (`is_deleted = FALSE`).
   - Dedicated views & endpoints allow listing and restoring soft-deleted employees.
   - No global `@SQLRestriction("is_deleted = false")` on `Employee` so viewing and restoring deleted records stays explicit and reliable.
   - **Active-only email uniqueness**: enforced at PostgreSQL level with:
     ```sql
     CREATE UNIQUE INDEX uq_employees_email_active
     ON employees (LOWER(email))
     WHERE is_deleted = FALSE;
     ```
     If restoring a deleted employee would collide with an active employee's email, the API returns **`409 Conflict`**.
2. **Normalized Skills Schema**:
   - Separate `skills` table and `employee_skills` join table (3NF).
   - Mapped via `@ManyToMany(fetch = FetchType.LAZY)` + `@JoinTable(name = "employee_skills")` using `Set<Skill>` (no Lombok `@Data` on entities).
   - Soft deleting an employee preserves its `employee_skills` rows so restoring brings skills back intact.
3. **Flyway-Only Schema Management**:
   - `spring.jpa.hibernate.ddl-auto: validate` (never `update`).
   - `spring.flyway.enabled: true`.
4. **No Hardcoded Credentials**:
   - `DB_HOST`, `DB_PORT`, `DB_NAME` (default `magnus_db`), `DB_USERNAME`, and `DB_PASSWORD` are supplied exclusively via environment variables.
5. **Swagger UI / OpenAPI**:
   - Enabled via `springdoc-openapi-starter-webmvc-ui` + `OpenApiConfig.java`.
6. **Live Verification Gate**:
   - No Employee or Skill fields/migrations are generated until the original Magnus Employee Create, Employee Search, and **More** menu pages are verified and documented in `docs/magnus-verification.md`.

---

## 4. Planned Employee & Skill REST Contract (Phase 2)

| Method | Endpoint | Purpose | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/skills` | List active skills for Create/Edit checkboxes | `200` |
| `GET` | `/api/v1/employees` | Paginated search of **active** employees (`isDeleted = false`) | `200` |
| `GET` | `/api/v1/employees/deleted` | Paginated list/search of **deleted** employees (`isDeleted = true`) | `200` |
| `GET` | `/api/v1/employees/{id}` | Fetch single **active** employee | `200`, `404` |
| `POST` | `/api/v1/employees` | Create employee + normalized skill assignments | `201`, `400`, `409` |
| `PUT` | `/api/v1/employees/{id}` | Update active employee + sync skill assignments | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/v1/employees/{id}` | Soft delete (`isDeleted = true`, `deletedAt = now()`) | `204`, `404` |
| `PATCH` | `/api/v1/employees/{id}/restore` | Restore deleted employee (`isDeleted = false`, `deletedAt = null`) | `200`, `404`, `409` |

---

## 5. Incremental Delivery Roadmap

```mermaid
flowchart LR
    P1["Phase 1: Foundation & Scaffolding (Done)"] --> V["Live Verification: Original Magnus Pages"]
    V --> P2["Phase 2: Flyway Migrations + Employee & Skill Backend + Tests"]
    P2 --> P3["Phase 3: Employee Frontend CRUD + Deleted View & Restore"]
    P3 --> P4["Phase 4: All Verified 'More' Menu Modules"]
    P4 --> P5["Phase 5: Auth/Settings (if required) + Final QA & Docs"]
```

- **Phase 1**: Project foundations (`docs/`, `backend/` + Maven Wrapper + Swagger + env-var `magnus_db` config, `frontend/` + Vite + Bootstrap + custom CSS).
- **Live Verification Gate**: Document exact Create/Search fields, Skills list, Country/City rules, and all **More** menu options in `docs/magnus-verification.md`.
- **Phase 2**: `V1`/`V2` Flyway migrations, `Skill` and `Employee` modules, soft delete + restore, partial unique index handling (`409 Conflict`), tests.
- **Phase 3**: React/Bootstrap Employee UI (Create, Search/List, Edit, Soft Delete modal, Deleted Employees & Restore).
- **Phase 4**: All verified options under the **More** menu, implemented incrementally as vertical slices.
- **Phase 5**: Authentication/Settings (if required), final polish, QA, and documentation.

