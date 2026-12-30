package com.magnusreplica.reference;

import com.magnusreplica.common.exception.GlobalExceptionHandler;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.location.LocationController;
import com.magnusreplica.location.LocationService;
import com.magnusreplica.location.dto.CityResponse;
import com.magnusreplica.location.dto.CountryResponse;
import com.magnusreplica.skill.SkillController;
import com.magnusreplica.skill.SkillService;
import com.magnusreplica.skill.dto.SkillResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import com.magnusreplica.auth.CookieAuthFilter;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = {SkillController.class, LocationController.class},
        excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = CookieAuthFilter.class)
)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class ReferenceControllersTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SkillService skillService;

    @MockitoBean
    private LocationService locationService;

    @Test
    void getActiveSkills_shouldReturn200() throws Exception {
        when(skillService.getActiveSkills()).thenReturn(List.of(
                new SkillResponse(1L, "AWS"),
                new SkillResponse(2L, "DevOps")
        ));

        mockMvc.perform(get("/api/v1/skills"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("AWS"))
                .andExpect(jsonPath("$[1].name").value("DevOps"));
    }

    @Test
    void getCountries_shouldReturn200() throws Exception {
        when(locationService.getCountries()).thenReturn(List.of(new CountryResponse(1L, "India", "IN")));

        mockMvc.perform(get("/api/v1/countries"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("India"));
    }

    @Test
    void getCitiesByCountry_shouldReturn200() throws Exception {
        when(locationService.getCitiesByCountry(1L)).thenReturn(List.of(new CityResponse(10L, 1L, "Hyderabad")));

        mockMvc.perform(get("/api/v1/countries/1/cities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Hyderabad"));
    }

    @Test
    void getCitiesByCountry_shouldReturn404WhenCountryMissing() throws Exception {
        when(locationService.getCitiesByCountry(99L))
                .thenThrow(new ResourceNotFoundException("Country not found with id: 99"));

        mockMvc.perform(get("/api/v1/countries/99/cities"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}

