package com.magnusreplica.employee;

import com.magnusreplica.common.dto.PageResponse;
import com.magnusreplica.employee.dto.EmployeeCreateRequest;
import com.magnusreplica.employee.dto.EmployeeFilterRequest;
import com.magnusreplica.employee.dto.EmployeeResponse;
import com.magnusreplica.employee.dto.EmployeeUpdateRequest;

public interface EmployeeService {

    PageResponse<EmployeeResponse> searchActiveEmployees(
            EmployeeFilterRequest filter,
            int page,
            int size,
            String sortBy,
            String sortDir
    );

    PageResponse<EmployeeResponse> searchDeletedEmployees(
            EmployeeFilterRequest filter,
            int page,
            int size,
            String sortBy,
            String sortDir
    );

    EmployeeResponse getActiveEmployeeById(Long id);

    EmployeeResponse createEmployee(EmployeeCreateRequest request);

    EmployeeResponse updateEmployee(Long id, EmployeeUpdateRequest request);

    void softDeleteEmployee(Long id);

    EmployeeResponse restoreEmployee(Long id);
}

