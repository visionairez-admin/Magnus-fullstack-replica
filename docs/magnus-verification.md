# Magnus Replica — Verification & Schema Basis

> Source portal: `https://magnus.jalatechnologies.com` (login-gated; live DOM was not accessed directly from this environment)  
> Schema basis: Publicly documented JALA Academy Magnus Employee Create / Search fields and assignment requirements.  
> If any label, dropdown option, or skill differs on the live authenticated site, adjust via a follow-up Flyway migration (`V3__...sql`).

---

## 1. Employee → Create Fields

| Field | Column | Type | Required | Validation / Notes |
| --- | --- | --- | --- | --- |
| First Name | `first_name` | `VARCHAR(100)` | Yes | Not blank, max 100 |
| Last Name | `last_name` | `VARCHAR(100)` | Yes | Not blank, max 100 |
| Email | `email` | `VARCHAR(255)` | Yes | Valid email, stored normalized lowercase; **unique where `is_deleted = FALSE`** |
| Mobile Number | `mobile_number` | `VARCHAR(20)` | Yes | 10–15 digits (optional leading `+`? Keep strict `^[0-9]{10,15}$` to match numeric mobile input) |
| Date of Birth | `date_of_birth` | `DATE` | No | Must be in the past (`@Past`) when provided |
| Gender | `gender` | `VARCHAR(20)` | Yes | `MALE` or `FEMALE` |
| Address | `address` | `TEXT` | No | Max 1000 characters |
| Country | `country_id` | `BIGINT` FK → `countries(id)` | No | Must exist if provided |
| City | `city_id` | `BIGINT` FK → `cities(id)` | No | Must belong to selected `country_id`; must be `NULL` when `other_city = TRUE` |
| Other City (toggle) | `other_city` | `BOOLEAN` | Yes (default `false`) | Enables free-text city entry |
| Other City (name) | `other_city_name` | `VARCHAR(100)` | Conditional | Required when `other_city = TRUE`; must be `NULL` when `other_city = FALSE` |
| Skills | `employee_skills` | M:N join table → `skills(id)` | No | Normalized table (`employee_id`, `skill_id`); preserved on soft delete |
| Soft Delete Flag | `is_deleted` | `BOOLEAN` | Yes (default `false`) | Approved Magnus Replica enhancement |
| Deleted Timestamp | `deleted_at` | `TIMESTAMPTZ` | Conditional | Set when soft-deleted, `NULL` when active |
| Auditing | `created_at`, `updated_at` | `TIMESTAMPTZ` | Yes | Managed by Spring Data JPA Auditing |

### Seeded Skills (`V2__seed_reference_data.sql`)
- `AWS`
- `DevOps`
- `Full Stack Developer`
- `Middleware`
- `QA-Automation`
- `WebServices`

### Seeded Countries (`V2__seed_reference_data.sql`)
- Bangladesh, Canada, France, India, Japan, Nepal, Sri Lanka, UK, USA (with representative cities mapped via `country_id`)

---

## 2. Employee → Search Operations

| Operation / Filter | Supported | Notes |
| --- | --- | --- |
| Search by `name` | Yes | Case-insensitive substring match on `first_name`, `last_name`, or full name |
| Search by `mobile` | Yes | Substring match on `mobile_number` |
| Exclude deleted records | Yes | Active endpoint enforces `is_deleted = FALSE` |
| Server-side pagination & sorting | Yes | `page`, `size` (1–100, default 10), allowlisted `sort` |
| View deleted employees | Yes | `GET /api/v1/employees/deleted` (`is_deleted = TRUE`) |
| Restore deleted employee | Yes | `PATCH /api/v1/employees/{id}/restore` (`409 Conflict` on active email collision) |

---

## 3. "More" Menu Modules (Phase 4)

1. **Multiple Tabs** — Verified (`https://magnus.jalatechnologies.com/Home/Tabs`) & implemented at `/more/tabs`:
   - Heading: `Tabs`, Breadcrumb: `Home > More Tabs`
   - 3 tabs: `Plan to Succeed`, `UnLearning`, `Ways of Unlearning`
   - Each tab displays its own content and 2 text inputs (6 total); values persist when switching tabs.
2. **Menu** — Verified (`https://magnus.jalatechnologies.com/Home/Menu`) & implemented at `/more/menu`:
   - Heading: `Menu`, Breadcrumb: `Home > More Menu`
   - Single Menus: `Testing`, `Java`, `.Net`, `Data Base`
   - Sub Menus: `Testing` (`Selenium`, `Manual Testing`, `DB Testing`, `Unit Testing`), `JAVA` (`Adv Java`, `Core Java`, `Spring`, `Hibernate`), `.Net` (`C#`, `ASP.NET`, `ADO.NET`, `MVC`), `Database` (`SQL`, `My Sql`, `Oracle`, `H2`)
3. **Autocomplete** — Verified (`https://magnus.jalatechnologies.com/Home/AutoComplete`) & implemented at `/more/autocomplete`:
   - Heading: `Autocomplete`, Breadcrumb: `Home > More Autocomplete`
   - Single Values: `Tags:` text input with single selection
   - Multiple Values: `Tags:` text input with multi-selection, duplicate prevention, removable tag chips
   - Keyboard navigation (`ArrowDown`/`ArrowUp`/`Enter`/`Escape`); uses a local client-side suggestion dataset
4. **Collapsible Content** — Verified headings (`https://magnus.jalatechnologies.com/Home/Collapse`) & implemented at `/more/collapse`:
   - Heading: `Collapsible Content`, Breadcrumb: `Home > More Collapsible Content`
   - Sections: `Single Collapse` (one open at a time) and `Multiple Collapse` (multiple open simultaneously)
   - Verified headings: `Know your goals and Prioritize Wisely`, `Be focused and Eliminate Distractions`, `Chose the right mentor to Succeed in career`, `Collaborate with Colleagues`, `Learn Anything Quickly`, `Keep Calm and Keep On Coding`, `Reasons People Give Up on Their Goals Too Early`, `Signs of Settling For Less In Life`
   - Full verbatim JALA paragraphs could not be retrieved in this session; complete, topic-matched educational paragraphs/lines were authored in `collapsibleData.js` (clearly noted as authored content, not verbatim original copy).
5. **Images (Uploading/Downloading Image)** — Verified layout (`https://magnus.jalatechnologies.com/Home/UploadImage`) & implemented full-stack at `/more/images`:
   - Heading: `Uploading/Downloading Image`, Breadcrumb: `Home > More Uploading/Downloading Image`
   - Form fields: `Select File` (file input), `File Name` (text input), `Upload` (button)
   - Section heading: `List Of Images` (loaded from PostgreSQL metadata + safe local disk storage; no hardcoded sample entries)
   - Thumbnails link to full inline image (`/api/v1/images/{id}/content`) with explicit Download action (`/api/v1/images/{id}/download`)
   - **Assumptions (not verified on original portal)**: allowed formats `PNG`, `JPEG`, `GIF`, `WEBP` (SVG excluded for XSS safety), magic-byte validation, max size `5 MB`, UUID filenames stored under `app.storage.image-dir` (`IMAGE_STORAGE_DIR`, default `uploads/images`), and optional `File Name` falling back to sanitized original filename when left blank.
6. **Slider** — Verified structure (`https://magnus.jalatechnologies.com/Home/Slider`) & implemented at `/more/slider`:
   - Heading: `Slider`, Breadcrumb: `Home > More Slider`
   - Initial value: `4`; synchronized range slider, text input, and `Current Slider Value: <value>` label
   - **Assumptions (not verified on original portal)**: range `min = 0`, `max = 10`, `step = 1`, whole-number validation with inline error feedback keeping the last valid slider value on invalid/out-of-range input.
7. **Tooltips** — Verified structure (`https://magnus.jalatechnologies.com/Home/Tooltip`) & implemented at `/more/tooltip`:
   - Heading: `Tooltip`, Breadcrumb: `Home > More Tooltip`
   - Section heading: `Tooltips`; Button: `Check the Tooltip Before You Click.`
   - **Assumptions (not verified on original portal)**: because the extracted original button had an empty `title` attribute, an explanatory tooltip message (`Thank you for checking this tooltip before clicking the button.`) is shown on mouse hover and keyboard focus (`aria-describedby` + `role="tooltip"`), and dismissed on mouse leave, blur, or `Escape`.
8. **Popups** — Verified (`https://magnus.jalatechnologies.com/Home/Popup`) & implemented at `/more/popup`:
   - Heading: `Popup`, Breadcrumb: `Home > More Popup`, Section heading: `Popups`
   - External popup links: `Popup One` (`https://www.google.com`), `Popup Two` (`https://www.tutorialspoint.com`), `Popup Three` (`http://www.tutorialsteacher.com/`), `Popup Duplicate` (`https://www.javatpoint.com/java-tutorial`) opened with `noopener,noreferrer`
   - `Duplicate Tab` opens the current page URL in a new tab; `In Window Popup` opens an accessible modal (`Popup One` / `Popup One body..` / verified Lorem paragraph, close via `×`, `Close`, backdrop, or `Escape`, with focus restoration)
   - Native JS dialogs: `Alert Box`, `Confirm Box`, and `Prompt Box`
   - **Assumptions (not verified on original portal)**: exact prompt/confirm/alert message strings and the on-page status summary text for Confirm/Prompt results, plus a warning banner when `window.open` is blocked by the browser.
9. **Links** — Verified (`https://magnus.jalatechnologies.com/Home/Links`) & implemented at `/more/links`:
   - Heading: `Links`, Breadcrumb: `Home > More Links`
   - `Working Links`: `Link 1` (`http://www.workinglinks.co.uk/`), `Link 2` (`https://www.google.co.in/`), `Link 3` (`http://jalatechnologies.com/`)
   - `Broken Links`: `Link 1`, `Link 2`, `Link 3` all pointing to `https://magnus.jalatechnologies.com/Home/www.brokenlinkcheck.com/`
   - `Image Links`: `Growic Link` (`http://www.growictech.com/`), `Linkedin Link` (`https://www.linkedin.com/uas/login`), `Goggle Link` (`https://www.google.co.in/`), `Jala Technologies Link` (`http://jalatechnologies.com/`) using local SVG placeholder images (original brand logos not present in repo)
   - `Status Codes`: `200` (`http://www.restapitutorial.com/httpstatuscodes.html`), `301` (`https://magnus.jalatechnologies.com/ErrorHandler/RedirectPermanently`), `404` (`https://magnus.jalatechnologies.com/ErrorHandler/NotFound`), `500` (`https://magnus.jalatechnologies.com/ErrorHandler/InternalServerError`)
   - All external anchors open in a new tab with `rel="noopener noreferrer"`.
10. **CSS Properties** — Verified (`https://magnus.jalatechnologies.com/Home/CssProperty`) & implemented at `/more/css-properties`:
    - Heading: `Css Properties`, Breadcrumb: `Home > More Css Properties`
    - Five sections: `Links` (`Link 1`–`Link 5` with verified destinations), `Labels` (`Default`, `Primary`, `Success`, `Info`, `Warning`, `Danger`), `Buttons` (`Default`, `Primary`, `Success`, `Warning`, `Danger`), `Alerts` (4 independently dismissible contextual alerts), and `Progress Bars` (`40% Complete (success)`, `20% Complete`, `60% Complete (warning)`, `80% Complete (danger)`).
11. **iFrames** — Verified structure (`https://magnus.jalatechnologies.com/Home/Iframe`) & implemented at `/more/iframe`:
    - Heading: `iFrames`, Breadcrumb: `Home > More iFrames`, Section heading: `Iframes`
    - Three responsive frame sections (`Frame One`, `Frame Two`, `Frame Three`) with accessible `title` attributes and fallback text (`Your browser does not support iframes.`)
    - **Assumptions (not verified on original portal)**: original iframe source URLs, dimensions, and embedded content were not verified; uses safe `sandbox=""` local `srcDoc` placeholder documents and Bootstrap `.ratio.ratio-16x9` responsive containers with graceful error fallback.
