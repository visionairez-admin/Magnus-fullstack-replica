package com.magnusreplica.location.dto;

import com.magnusreplica.location.City;

public record CityResponse(
        Long id,
        Long countryId,
        String name
) {
    public static CityResponse from(City city) {
        return new CityResponse(city.getId(), city.getCountry().getId(), city.getName());
    }
}

