package com.magnusreplica.employee.dto;

import com.magnusreplica.employee.Gender;
import com.magnusreplica.skill.dto.SkillResponse;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record EmployeeResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String mobileNumber,
        LocalDate dateOfBirth,
        Gender gender,
        String address,
        Long countryId,
        String countryName,
        Long cityId,
        String cityName,
        boolean otherCity,
        String otherCityName,
        List<SkillResponse> skills,
        boolean isDeleted,
        Instant deletedAt,
        Instant createdAt,
        Instant updatedAt
) {
}

