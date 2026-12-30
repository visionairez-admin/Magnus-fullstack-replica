import { Link } from 'react-router-dom';

function formatGender(gender) {
  if (gender === 'MALE') {
    return 'Male';
  }
  if (gender === 'FEMALE') {
    return 'Female';
  }
  return gender || '—';
}

function formatCity(employee) {
  if (employee.otherCity) {
    return employee.otherCityName || '—';
  }
  return employee.cityName || '—';
}

export default function EmployeeTable({
  employees,
  mode = 'active',
  onDelete,
  onRestore,
}) {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Mobile No</th>
            <th>Email Id</th>
            <th>Gender</th>
            <th>Birth Date</th>
            <th>Country</th>
            <th>City</th>
            <th className="text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => {
            const fullName = `${employee.firstName} ${employee.lastName}`;
            return (
              <tr key={employee.id}>
                <td>{employee.firstName}</td>
                <td>{employee.lastName}</td>
                <td>{employee.mobileNumber}</td>
                <td>{employee.email}</td>
                <td>{formatGender(employee.gender)}</td>
                <td>{employee.dateOfBirth || '—'}</td>
                <td>{employee.countryName || '—'}</td>
                <td>{formatCity(employee)}</td>
                <td className="text-center text-nowrap">
                  {mode === 'active' ? (
                    <div className="d-inline-flex gap-2">
                      <Link
                        to={`/employees/${employee.id}/edit`}
                        className="btn btn-sm btn-success"
                        aria-label={`Edit ${fullName}`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        aria-label={`Delete ${fullName}`}
                        onClick={() => onDelete?.(employee)}
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      aria-label={`Restore ${fullName}`}
                      onClick={() => onRestore?.(employee)}
                    >
                      Restore
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

