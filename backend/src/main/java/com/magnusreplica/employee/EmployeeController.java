package com.magnusreplica.employee;

import com.magnusreplica.common.dto.PageResponse;
import com.magnusreplica.employee.dto.EmployeeCreateRequest;
import com.magnusreplica.employee.dto.EmployeeFilterRequest;
import com.magnusreplica.employee.dto.EmployeeResponse;
import com.magnusreplica.employee.dto.EmployeeUpdateRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/employees")
@Tag(name = "Employees", description = "Employee CRUD, search, pagination, soft delete, and restore operations")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    @Operation(summary = "Search active employees with server-side pagination")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Paginated active employees returned"),
            @ApiResponse(responseCode = "400", description = "Invalid pagination or sort parameters")
    })
    public PageResponse<EmployeeResponse> searchActiveEmployees(
            @Parameter(description = "Case-insensitive partial match on first name, last name, or full name")
            @RequestParam(required = false) String name,
            @Parameter(description = "Partial match on mobile number")
            @RequestParam(required = false) String mobile,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return employeeService.searchActiveEmployees(
                new EmployeeFilterRequest(name, mobile), page, size, sortBy, sortDir
        );
    }

    @GetMapping("/deleted")
    @Operation(summary = "List and search soft-deleted employees")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Paginated deleted employees returned"),
            @ApiResponse(responseCode = "400", description = "Invalid pagination or sort parameters")
    })
    public PageResponse<EmployeeResponse> searchDeletedEmployees(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String mobile,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "deletedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return employeeService.searchDeletedEmployees(
                new EmployeeFilterRequest(name, mobile), page, size, sortBy, sortDir
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an active employee by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Active employee found"),
            @ApiResponse(responseCode = "404", description = "Active employee not found")
    })
    public EmployeeResponse getEmployeeById(@PathVariable Long id) {
        return employeeService.getActiveEmployeeById(id);
    }

    @PostMapping
    @Operation(summary = "Create a new employee")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Employee created"),
            @ApiResponse(responseCode = "400", description = "Validation or relationship error"),
            @ApiResponse(responseCode = "409", description = "Duplicate active email address")
    })
    public ResponseEntity<EmployeeResponse> createEmployee(@Valid @RequestBody EmployeeCreateRequest request) {
        EmployeeResponse created = employeeService.createEmployee(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an active employee")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee updated"),
            @ApiResponse(responseCode = "400", description = "Validation or relationship error"),
            @ApiResponse(responseCode = "404", description = "Active employee not found"),
            @ApiResponse(responseCode = "409", description = "Duplicate active email address")
    })
    public EmployeeResponse updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeUpdateRequest request
    ) {
        return employeeService.updateEmployee(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Soft delete an active employee")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Employee soft-deleted"),
            @ApiResponse(responseCode = "404", description = "Active employee not found")
    })
    public ResponseEntity<Void> softDeleteEmployee(@PathVariable Long id) {
        employeeService.softDeleteEmployee(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/restore")
    @Operation(summary = "Restore a soft-deleted employee")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee restored"),
            @ApiResponse(responseCode = "404", description = "Deleted employee not found"),
            @ApiResponse(responseCode = "409", description = "Cannot restore due to active email conflict")
    })
    public EmployeeResponse restoreEmployee(@PathVariable Long id) {
        return employeeService.restoreEmployee(id);
    }
}

