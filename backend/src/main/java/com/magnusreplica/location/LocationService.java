package com.magnusreplica.location;

import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.location.dto.CityResponse;
import com.magnusreplica.location.dto.CountryResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LocationService {

    private final CountryRepository countryRepository;
    private final CityRepository cityRepository;

    public LocationService(CountryRepository countryRepository, CityRepository cityRepository) {
        this.countryRepository = countryRepository;
        this.cityRepository = cityRepository;
    }

    @Transactional(readOnly = true)
    public List<CountryResponse> getCountries() {
        return countryRepository.findAllByOrderByNameAsc()
                .stream()
                .map(CountryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CityResponse> getCitiesByCountry(Long countryId) {
        if (!countryRepository.existsById(countryId)) {
            throw new ResourceNotFoundException("Country not found with id: " + countryId);
        }
        return cityRepository.findAllByCountryIdOrderByNameAsc(countryId)
                .stream()
                .map(CityResponse::from)
                .toList();
    }
}

