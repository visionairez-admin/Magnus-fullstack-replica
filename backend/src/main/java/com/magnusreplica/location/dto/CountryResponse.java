package com.magnusreplica.location.dto;

import com.magnusreplica.location.Country;

public record CountryResponse(
        Long id,
        String name,
        String code
) {
    public static CountryResponse from(Country country) {
        return new CountryResponse(country.getId(), country.getName(), country.getCode());
    }
}

