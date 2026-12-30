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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EmployeeServiceImpl implements EmployeeService {

    private static final int MAX_PAGE_SIZE = 100;
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id",
            "firstName",
            "lastName",
            "email",
            "mobileNumber",
            "dateOfBirth",
            "createdAt",
            "updatedAt",
            "deletedAt"
    );

    private final EmployeeRepository employeeRepository;
    private final CountryRepository countryRepository;
    private final CityRepository cityRepository;
    private final SkillRepository skillRepository;
    private final EmployeeMapper employeeMapper;

    public EmployeeServiceImpl(
            EmployeeRepository employeeRepository,
            CountryRepository countryRepository,
            CityRepository cityRepository,
            SkillRepository skillRepository,
            EmployeeMapper employeeMapper
    ) {
        this.employeeRepository = employeeRepository;
        this.countryRepository = countryRepository;
        this.cityRepository = cityRepository;
        this.skillRepository = skillRepository;
        this.employeeMapper = employeeMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> searchActiveEmployees(
            EmployeeFilterRequest filter,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        Pageable pageable = buildPageable(page, size, sortBy, sortDir, "id");
        Page<EmployeeResponse> result = employeeRepository
                .findAll(EmployeeSpecification.build(filter, false), pageable)
                .map(employeeMapper::toResponse);
        return PageResponse.from(result);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> searchDeletedEmployees(
            EmployeeFilterRequest filter,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        Pageable pageable = buildPageable(page, size, sortBy, sortDir, "deletedAt");
        Page<EmployeeResponse> result = employeeRepository
                .findAll(EmployeeSpecification.build(filter, true), pageable)
                .map(employeeMapper::toResponse);
        return PageResponse.from(result);
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeResponse getActiveEmployeeById(Long id) {
        Employee employee = employeeRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return employeeMapper.toResponse(employee);
    }

    @Override
    @Transactional
    public EmployeeResponse createEmployee(EmployeeCreateRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalse(normalizedEmail)) {
            throw new DuplicateResourceException("An active employee already exists with email: " + normalizedEmail);
        }

        Employee employee = new Employee();
        applyEmployeeFields(
                employee,
                request.firstName(),
                request.lastName(),
                normalizedEmail,
                request.mobileNumber(),
                request.dateOfBirth(),
                request.gender(),
                request.address(),
                request.countryId(),
                request.cityId(),
                request.otherCity(),
                request.otherCityName(),
                request.skillIds()
        );

        Employee saved = employeeRepository.save(employee);
        return employeeMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeUpdateRequest request) {
        Employee employee = employeeRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        String normalizedEmail = normalizeEmail(request.email());
        if (employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalseAndIdNot(normalizedEmail, id)) {
            throw new DuplicateResourceException("Another active employee already exists with email: " + normalizedEmail);
        }

        applyEmployeeFields(
                employee,
                request.firstName(),
                request.lastName(),
                normalizedEmail,
                request.mobileNumber(),
                request.dateOfBirth(),
                request.gender(),
                request.address(),
                request.countryId(),
                request.cityId(),
                request.otherCity(),
                request.otherCityName(),
                request.skillIds()
        );

        Employee saved = employeeRepository.save(employee);
        return employeeMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void softDeleteEmployee(Long id) {
        Employee employee = employeeRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        employee.softDelete(Instant.now());
        employeeRepository.save(employee);
    }

    @Override
    @Transactional
    public EmployeeResponse restoreEmployee(Long id) {
        Employee employee = employeeRepository.findByIdAndIsDeletedTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deleted employee not found with id: " + id));

        if (employeeRepository.existsByEmailIgnoreCaseAndIsDeletedFalseAndIdNot(employee.getEmail(), id)) {
            throw new DuplicateResourceException(
                    "Cannot restore employee: another active employee already uses email: " + employee.getEmail()
            );
        }

        employee.restore();
        Employee saved = employeeRepository.save(employee);
        return employeeMapper.toResponse(saved);
    }

    private void applyEmployeeFields(
            Employee employee,
            String firstName,
            String lastName,
            String normalizedEmail,
            String mobileNumber,
            LocalDate dateOfBirth,
            Gender gender,
            String address,
            Long countryId,
            Long cityId,
            boolean otherCity,
            String otherCityName,
            List<Long> skillIds
    ) {
        employee.setFirstName(firstName.trim());
        employee.setLastName(lastName.trim());
        employee.setEmail(normalizedEmail);
        employee.setMobileNumber(mobileNumber.trim());
        employee.setDateOfBirth(dateOfBirth);
        employee.setGender(gender);
        employee.setAddress(trimToNull(address));

        Country country = resolveCountry(countryId);
        LocationSelection location = resolveCitySelection(country, cityId, otherCity, otherCityName);
        employee.setCountry(country);
        employee.setCity(location.city());
        employee.setOtherCity(location.otherCity());
        employee.setOtherCityName(location.otherCityName());

        Set<Skill> skills = resolveSkills(skillIds);
        employee.replaceSkills(skills);
    }

    private Country resolveCountry(Long countryId) {
        if (countryId == null) {
            return null;
        }
        return countryRepository.findById(countryId)
                .orElseThrow(() -> new BadRequestException("Invalid countryId: " + countryId));
    }

    private LocationSelection resolveCitySelection(
            Country country,
            Long cityId,
            boolean otherCity,
            String otherCityName
    ) {
        String cleanedOtherCity = trimToNull(otherCityName);

        if (otherCity) {
            if (cityId != null) {
                throw new BadRequestException("cityId must be null when otherCity is true.");
            }
            if (cleanedOtherCity == null) {
                throw new BadRequestException("otherCityName is required when otherCity is true.");
            }
            return new LocationSelection(null, true, cleanedOtherCity);
        }

        if (cleanedOtherCity != null) {
            throw new BadRequestException("otherCityName must be null when otherCity is false.");
        }

        if (cityId == null) {
            return new LocationSelection(null, false, null);
        }

        if (country == null) {
            throw new BadRequestException("countryId is required when cityId is provided.");
        }

        City city = cityRepository.findById(cityId)
                .orElseThrow(() -> new BadRequestException("Invalid cityId: " + cityId));

        if (!city.getCountry().getId().equals(country.getId())) {
            throw new BadRequestException("City " + cityId + " does not belong to country " + country.getId() + ".");
        }

        return new LocationSelection(city, false, null);
    }

    private Set<Skill> resolveSkills(List<Long> skillIds) {
        if (skillIds == null || skillIds.isEmpty()) {
            return Set.of();
        }

        Set<Long> requestedIds = new LinkedHashSet<>(skillIds);
        List<Skill> foundSkills = skillRepository.findAllByIdInAndActiveTrue(requestedIds);

        if (foundSkills.size() != requestedIds.size()) {
            Set<Long> foundIds = foundSkills.stream()
                    .map(Skill::getId)
                    .collect(Collectors.toSet());
            List<Long> missingIds = requestedIds.stream()
                    .filter(id -> !foundIds.contains(id))
                    .toList();
            throw new BadRequestException("Invalid or inactive skill IDs: " + missingIds);
        }

        return new HashSet<>(foundSkills);
    }

    private Pageable buildPageable(int page, int size, String sortBy, String sortDir, String defaultSort) {
        if (page < 0) {
            throw new BadRequestException("page must be greater than or equal to 0.");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("size must be between 1 and " + MAX_PAGE_SIZE + ".");
        }

        String resolvedSort = (sortBy == null || sortBy.isBlank()) ? defaultSort : sortBy.trim();
        if (!ALLOWED_SORT_FIELDS.contains(resolvedSort)) {
            throw new BadRequestException("Invalid sortBy field: " + resolvedSort);
        }

        Sort.Direction direction;
        if (sortDir == null || sortDir.isBlank()) {
            direction = Sort.Direction.DESC;
        } else {
            try {
                direction = Sort.Direction.fromString(sortDir.trim());
            } catch (IllegalArgumentException ex) {
                throw new BadRequestException("Invalid sortDir value. Use 'asc' or 'desc'.");
            }
        }

        return PageRequest.of(page, size, Sort.by(direction, resolvedSort));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private record LocationSelection(City city, boolean otherCity, String otherCityName) {
    }
}

