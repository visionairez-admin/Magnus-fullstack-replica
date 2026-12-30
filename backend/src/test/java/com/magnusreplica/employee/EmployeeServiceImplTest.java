package com.magnusreplica.employee;

import com.magnusreplica.common.dto.PageResponse;
import com.magnusreplica.common.exception.BadRequestException;
import com.magnusreplica.common.exception.DuplicateResourceException;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.employee.dto.EmployeeCreateRequest;
import com.magnusreplica.employee.dto.EmployeeFilterRequest;
import com.magnusreplica.employee.dto.EmployeeResponse;
import com.magnusreplica.employee.dto.EmployeeUpdateRequest;
import com.magnusreplica.location.City;
import com.magnusreplica.location.CityRepository;
import com.magnusreplica.location.Country;
import com.magnusreplica.location.CountryRepository;
import com.magnusreplica.skill.Skill;
import com.magnusreplica.skill.SkillRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceImplTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private CountryRepository countryRepository;

    @Mock
    private CityRepository cityRepository;

    @Mock
    private SkillRepository skillRepository;

    private EmployeeServiceImpl employeeService;

    private Country india;
    private Country usa;
    private City hyderabad;
    private City newYork;
    private Skill aws;
    private Skill devOps;

    @BeforeEach
    void setUp() {
        employeeService = new EmployeeServiceImpl(
                employeeRepository,
                countryRepository,
                cityRepository,
                skillRepository,
                new EmployeeMapper()
        );

        india = new Country("India", "IN");
        ReflectionTestUtils.setField(india, "id", 1L);

        usa = new Country("USA", "US");
        ReflectionTestUtils.setField(usa, "id", 2L);

        hyderabad = new City(india, "Hyderabad");
        ReflectionTestUtils.setField(hyderabad, "id", 10L);

        newYork = new City(usa, "New York");
        ReflectionTestUtils.setField(newYork, "id", 20L);

        aws = new Skill("AWS", true);
        ReflectionTestUtils.setField(aws, "id", 100L);

        devOps = new Skill("DevOps", true);
        ReflectionTestUtils.setField(devOps, "id", 101L);
    }

    @Test
    void createEmployee_shouldNormalizeEmailAssignLocationAndSkills() {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "  Asha ",
                " Rao ",
                " Asha.Rao@Example.COM ",
                "9876543210",
                LocalDate.of(1996, 5, 10),
                Gender.FEMALE,
                " 123 Tech Park ",
                1L,
                10L,
                false,
                null,
                List.of(100L, 101L, 100L)
        );

        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("asha.rao@example.com")).thenReturn(false);
        when(countryRepository.findById(1L)).thenReturn(Optional.of(india));
        when(cityRepository.findById(10L)).thenReturn(Optional.of(hyderabad));
        when(skillRepository.findAllByIdInAndActiveTrue(Set.of(100L, 101L))).thenReturn(List.of(aws, devOps));
        when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> {
            Employee saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 50L);
            return saved;
        });

        EmployeeResponse response = employeeService.createEmployee(request);

        assertThat(response.id()).isEqualTo(50L);
        assertThat(response.firstName()).isEqualTo("Asha");
        assertThat(response.lastName()).isEqualTo("Rao");
        assertThat(response.email()).isEqualTo("asha.rao@example.com");
        assertThat(response.countryName()).isEqualTo("India");
        assertThat(response.cityName()).isEqualTo("Hyderabad");
        assertThat(response.otherCity()).isFalse();
        assertThat(response.isDeleted()).isFalse();
        assertThat(response.skills()).extracting("name").containsExactly("AWS", "DevOps");
    }

    @Test
    void createEmployee_shouldThrowConflictWhenActiveEmailExists() {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, null, null, false, null, List.of()
        );
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("asha@example.com")).thenReturn(true);

        assertThatThrownBy(() -> employeeService.createEmployee(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("asha@example.com");

        verify(employeeRepository, never()).save(any());
    }

    @Test
    void createEmployee_shouldRejectCityFromDifferentCountry() {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, 1L, 20L, false, null, List.of()
        );
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("asha@example.com")).thenReturn(false);
        when(countryRepository.findById(1L)).thenReturn(Optional.of(india));
        when(cityRepository.findById(20L)).thenReturn(Optional.of(newYork));

        assertThatThrownBy(() -> employeeService.createEmployee(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("does not belong to country");
    }

    @Test
    void createEmployee_shouldValidateOtherCityRules() {
        EmployeeCreateRequest missingName = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, 1L, null, true, "   ", List.of()
        );
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("asha@example.com")).thenReturn(false);
        when(countryRepository.findById(1L)).thenReturn(Optional.of(india));

        assertThatThrownBy(() -> employeeService.createEmployee(missingName))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("otherCityName is required");

        EmployeeCreateRequest withCityId = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, 1L, 10L, true, "Warangal", List.of()
        );

        assertThatThrownBy(() -> employeeService.createEmployee(withCityId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("cityId must be null");
    }

    @Test
    void createEmployee_shouldRejectCityWithoutCountry() {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, null, 10L, false, null, List.of()
        );
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("asha@example.com")).thenReturn(false);

        assertThatThrownBy(() -> employeeService.createEmployee(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("countryId is required");
    }

    @Test
    void createEmployee_shouldRejectUnknownSkillIds() {
        EmployeeCreateRequest request = new EmployeeCreateRequest(
                "Asha", "Rao", "asha@example.com", "9876543210",
                null, Gender.FEMALE, null, null, null, false, null, List.of(100L, 999L)
        );
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("asha@example.com")).thenReturn(false);
        when(skillRepository.findAllByIdInAndActiveTrue(Set.of(100L, 999L))).thenReturn(List.of(aws));

        assertThatThrownBy(() -> employeeService.createEmployee(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("999");
    }

    @Test
    void updateEmployee_shouldRejectDuplicateEmailBelongingToAnotherEmployee() {
        Employee existing = buildActiveEmployee(1L, "old@example.com");
        EmployeeUpdateRequest request = new EmployeeUpdateRequest(
                "Asha", "Rao", "taken@example.com", "9876543210",
                null, Gender.FEMALE, null, null, null, false, null, List.of()
        );

        when(employeeRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(existing));
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalseAndIdNot("taken@example.com", 1L))
                .thenReturn(true);

        assertThatThrownBy(() -> employeeService.updateEmployee(1L, request))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void softDeleteEmployee_shouldSetFlagAndTimestampWhileKeepingSkills() {
        Employee existing = buildActiveEmployee(1L, "asha@example.com");
        existing.replaceSkills(Set.of(aws));
        when(employeeRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(existing));

        employeeService.softDeleteEmployee(1L);

        assertThat(existing.isDeleted()).isTrue();
        assertThat(existing.getDeletedAt()).isNotNull();
        assertThat(existing.getSkills()).containsExactly(aws);
        verify(employeeRepository).save(existing);
    }

    @Test
    void restoreEmployee_shouldClearDeletedFlagWhenEmailAvailable() {
        Employee deleted = buildActiveEmployee(5L, "asha@example.com");
        deleted.softDelete(Instant.now());
        deleted.replaceSkills(Set.of(aws));

        when(employeeRepository.findByIdAndIsDeletedTrue(5L)).thenReturn(Optional.of(deleted));
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalseAndIdNot("asha@example.com", 5L))
                .thenReturn(false);
        when(employeeRepository.save(deleted)).thenReturn(deleted);

        EmployeeResponse restored = employeeService.restoreEmployee(5L);

        assertThat(restored.isDeleted()).isFalse();
        assertThat(restored.deletedAt()).isNull();
        assertThat(restored.skills()).extracting("name").containsExactly("AWS");
    }

    @Test
    void restoreEmployee_shouldThrowConflictWhenActiveEmailAlreadyTaken() {
        Employee deleted = buildActiveEmployee(5L, "asha@example.com");
        deleted.softDelete(Instant.now());

        when(employeeRepository.findByIdAndIsDeletedTrue(5L)).thenReturn(Optional.of(deleted));
        when(employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalseAndIdNot("asha@example.com", 5L))
                .thenReturn(true);

        assertThatThrownBy(() -> employeeService.restoreEmployee(5L))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("Cannot restore employee");
        verify(employeeRepository, never()).save(any());
    }

    @Test
    void restoreEmployee_shouldThrowNotFoundWhenEmployeeNotDeleted() {
        when(employeeRepository.findByIdAndIsDeletedTrue(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.restoreEmployee(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @SuppressWarnings("unchecked")
    void searchActiveEmployees_shouldValidateSortAndReturnPageResponse() {
        Employee emp = buildActiveEmployee(1L, "asha@example.com");
        when(employeeRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(emp)));

        PageResponse<EmployeeResponse> page = employeeService.searchActiveEmployees(
                new EmployeeFilterRequest("asha", "987"), 0, 10, "firstName", "asc"
        );

        assertThat(page.content()).hasSize(1);
        assertThat(page.totalElements()).isEqualTo(1);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(employeeRepository).findAll(any(Specification.class), pageableCaptor.capture());
        assertThat(pageableCaptor.getValue().getSort().getOrderFor("firstName")).isNotNull();
    }

    @Test
    void searchActiveEmployees_shouldRejectDisallowedSortField() {
        assertThatThrownBy(() -> employeeService.searchActiveEmployees(
                new EmployeeFilterRequest(null, null), 0, 10, "password", "asc"
        ))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Invalid sortBy");
    }

    @Test
    void searchActiveEmployees_shouldRejectInvalidPageSize() {
        assertThatThrownBy(() -> employeeService.searchActiveEmployees(
                new EmployeeFilterRequest(null, null), 0, 500, "id", "desc"
        ))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("size must be between 1 and 100");
    }

    @Test
    void getActiveEmployeeById_shouldThrowNotFoundWhenMissingOrDeleted() {
        when(employeeRepository.findByIdAndIsDeletedFalse(eq(404L))).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.getActiveEmployeeById(404L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    private Employee buildActiveEmployee(Long id, String email) {
        Employee employee = new Employee();
        ReflectionTestUtils.setField(employee, "id", id);
        employee.setFirstName("Asha");
        employee.setLastName("Rao");
        employee.setEmail(email);
        employee.setMobileNumber("9876543210");
        employee.setGender(Gender.FEMALE);
        employee.setCountry(india);
        employee.setCity(hyderabad);
        employee.setOtherCity(false);
        return employee;
    }
}

