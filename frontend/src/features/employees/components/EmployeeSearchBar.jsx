export default function EmployeeSearchBar({
  name,
  mobile,
  onNameChange,
  onMobileChange,
  onSearch,
  onClear,
  isLoading = false,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form onSubmit={handleSubmit} className="row g-3 align-items-end mb-4">
      <div className="col-md-4">
        <label htmlFor="search-employee-name" className="form-label fw-semibold">
          Name
        </label>
        <input
          id="search-employee-name"
          type="text"
          className="form-control"
          placeholder="Employee Name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />
      </div>

      <div className="col-md-4">
        <label htmlFor="search-employee-mobile" className="form-label fw-semibold">
          Mobile No
        </label>
        <input
          id="search-employee-mobile"
          type="text"
          className="form-control"
          placeholder="Mobile No"
          value={mobile}
          onChange={(e) => onMobileChange(e.target.value)}
        />
      </div>

      <div className="col-md-4 d-flex gap-2">
        <button type="submit" className="btn btn-success" disabled={isLoading}>
          <i className="bi bi-search me-1" aria-hidden="true" />
          Search
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onClear}
          disabled={isLoading}
        >
          Clear
        </button>
      </div>
    </form>
  );
}

