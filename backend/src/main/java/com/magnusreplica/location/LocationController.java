package com.magnusreplica.location;

import com.magnusreplica.location.dto.CityResponse;
import com.magnusreplica.location.dto.CountryResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/countries")
@Tag(name = "Locations", description = "Country and dependent City reference data")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping
    @Operation(summary = "List all countries")
    public List<CountryResponse> getCountries() {
        return locationService.getCountries();
    }

    @GetMapping("/{countryId}/cities")
    @Operation(summary = "List cities for a given country")
    public List<CityResponse> getCitiesByCountry(@PathVariable Long countryId) {
        return locationService.getCitiesByCountry(countryId);
    }
}

