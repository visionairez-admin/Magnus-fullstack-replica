package com.magnusreplica.employee;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.magnusreplica.common.dto.PageResponse;
import com.magnusreplica.common.exception.DuplicateResourceException;
import com.magnusreplica.common.exception.GlobalExceptionHandler;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.employee.dto.EmployeeCreateRequest;
import com.magnusreplica.employee.dto.EmployeeResponse;
import com.magnusreplica.employee.dto.EmployeeUpdateRequest;
import com.magnusreplica.skill.dto.SkillResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import com.magnusreplica.auth.CookieAuthFilter;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = EmployeeController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = CookieAuthFilter.class)
)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private EmployeeService employeeService;

    @Test
    void createEmployee_shouldReturn201WithResponseBody() throws Exception {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                LocalDate.of(1996, 5, 10), Gender.FEMALE, "Hyderabad",
                1L, 10L, false, null, List.of(100L)
        );
        EmployeeResponse response = sampleResponse(1L, false, null);

        when(employeeService.createEmployee(any(EmployeeCreateRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.email").value("asha@example.com"))
                .andExpect(jsonPath("$.skills[0].name").value("AWS"))
                .andExpect(jsonPath("$.isDeleted").value(false));
    }

    @Test
    void createEmployee_shouldReturn400WithFieldErrorsWhenInvalid() throws Exception {
        EmployeeCreateRequest invalid = new EmployeeCreateRequest(
                "", "", "not-an-email", "123",
                LocalDate.now().plusDays(1), null, null,
                null, null, false, null, List.of()
        );

        mockMvc.perform(post("/api/v1/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.firstName").exists())
                .andExpect(jsonPath("$.fieldErrors.lastName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.mobileNumber").exists())
                .andExpect(jsonPath("$.fieldErrors.dateOfBirth").exists())
                .andExpect(jsonPath("$.fieldErrors.gender").exists());
    }

    @Test
    void createEmployee_shouldReturn409OnDuplicateActiveEmail() throws Exception {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, null, null, false, null, List.of()
        );
        when(employeeService.createEmployee(any(EmployeeCreateRequest.class)))
                .thenThrow(new DuplicateResourceException("An active employee already exists with email: asha@example.com"));

        mockMvc.perform(post("/api/v1/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void searchActiveEmployees_shouldReturn200WithPage() throws Exception {
        PageResponse<EmployeeResponse> page = new PageResponse<>(
                List.of(sampleResponse(1L, false, null)), 0, 10, 1, 1, true, true
        );
        when(employeeService.searchActiveEmployees(any(), eq(0), eq(10), eq("id"), eq("desc")))
                .thenReturn(page);

        mockMvc.perform(get("/api/v1/employees")
                        .param("name", "asha")
                        .param("mobile", "987"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(1))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void searchDeletedEmployees_shouldReturn200WithDeletedRecords() throws Exception {
        PageResponse<EmployeeResponse> page = new PageResponse<>(
                List.of(sampleResponse(2L, true, Instant.parse("2026-12-30T03:00:00Z"))),
                0, 10, 1, 1, true, true
        );
        when(employeeService.searchDeletedEmployees(any(), eq(0), eq(10), eq("deletedAt"), eq("desc")))
                .thenReturn(page);

        mockMvc.perform(get("/api/v1/employees/deleted"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].isDeleted").value(true));
    }

    @Test
    void getEmployeeById_shouldReturn404WhenNotFound() throws Exception {
        when(employeeService.getActiveEmployeeById(99L))
                .thenThrow(new ResourceNotFoundException("Employee not found with id: 99"));

        mockMvc.perform(get("/api/v1/employees/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void updateEmployee_shouldReturn200() throws Exception {
        EmployeeUpdateRequest request = new EmployeeUpdateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, 1L, 10L, false, null, List.of(100L)
        );
        when(employeeService.updateEmployee(eq(1L), any(EmployeeUpdateRequest.class)))
                .thenReturn(sampleResponse(1L, false, null));

        mockMvc.perform(put("/api/v1/employees/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void softDeleteEmployee_shouldReturn204() throws Exception {
        doNothing().when(employeeService).softDeleteEmployee(1L);

        mockMvc.perform(delete("/api/v1/employees/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void restoreEmployee_shouldReturn200() throws Exception {
        when(employeeService.restoreEmployee(2L)).thenReturn(sampleResponse(2L, false, null));

        mockMvc.perform(patch("/api/v1/employees/2/restore"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isDeleted").value(false));
    }

    @Test
    void restoreEmployee_shouldReturn409OnEmailConflict() throws Exception {
        doThrow(new DuplicateResourceException("Cannot restore employee: email already active"))
                .when(employeeService).restoreEmployee(2L);

        mockMvc.perform(patch("/api/v1/employees/2/restore"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    private EmployeeResponse sampleResponse(Long id, boolean isDeleted, Instant deletedAt) {
        return new EmployeeResponse(
                id,
                "Asha",
                "Rao",
                "asha@example.com",
                "9876543210",
                LocalDate.of(1996, 5, 10),
                Gender.FEMALE,
                "Hyderabad",
                1L,
                "India",
                10L,
                "Hyderabad",
                false,
                null,
                List.of(new SkillResponse(100L, "AWS")),
                isDeleted,
                deletedAt,
                Instant.parse("2026-12-30T02:00:00Z"),
                Instant.parse("2026-12-30T02:00:00Z")
        );
    }
}

