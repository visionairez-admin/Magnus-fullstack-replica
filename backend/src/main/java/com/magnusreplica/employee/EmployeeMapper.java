package com.magnusreplica.employee;

import com.magnusreplica.employee.dto.EmployeeResponse;
import com.magnusreplica.skill.dto.SkillResponse;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;

@Component
public class EmployeeMapper {

    public EmployeeResponse toResponse(Employee employee) {
        List<SkillResponse> skills = employee.getSkills().stream()
                .map(SkillResponse::from)
                .sorted(Comparator.comparing(SkillResponse::name, String.CASE_INSENSITIVE_ORDER))
                .toList();

        return new EmployeeResponse(
                employee.getId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail(),
                employee.getMobileNumber(),
                employee.getDateOfBirth(),
                employee.getGender(),
                employee.getAddress(),
                employee.getCountry() != null ? employee.getCountry().getId() : null,
                employee.getCountry() != null ? employee.getCountry().getName() : null,
                employee.getCity() != null ? employee.getCity().getId() : null,
                employee.getCity() != null ? employee.getCity().getName() : null,
                employee.isOtherCity(),
                employee.getOtherCityName(),
                skills,
                employee.isDeleted(),
                employee.getDeletedAt(),
                employee.getCreatedAt(),
                employee.getUpdatedAt()
        );
    }
}

