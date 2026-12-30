package com.magnusreplica.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.magnusreplica.auth.dto.ForgotPasswordRequest;
import com.magnusreplica.auth.dto.LoginRequest;
import com.magnusreplica.auth.dto.LoginType;
import com.magnusreplica.common.exception.GlobalExceptionHandler;
import com.magnusreplica.employee.EmployeeController;
import com.magnusreplica.employee.EmployeeService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({AuthController.class, EmployeeController.class})
@Import({SecurityConfig.class, EnvUserDetailsService.class, TokenService.class, CookieAuthFilter.class, GlobalExceptionHandler.class})
@TestPropertySource(properties = {
        "app.auth.token-secret=integration-test-secret-at-least-32-chars",
        "app.auth.demo-user.email=demo@example.com",
        "app.auth.demo-user.password=secret123",
        "app.auth.demo-user.display-name=Demo Trainee",
        "app.auth.admin-user.email=admin@example.com",
        "app.auth.admin-user.password=admin123",
        "app.auth.admin-user.display-name=Admin User"
})
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private EmployeeService employeeService;

    @Test
    void protectedEndpoint_shouldReturn401WhenUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/v1/employees"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_shouldAuthenticateValidUserSetCookieAndAllowProtectedAccess() throws Exception {
        LoginRequest request = new LoginRequest("demo@example.com", "secret123", false, LoginType.USER);

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("demo@example.com"))
                .andExpect(jsonPath("$.displayName").value("Demo Trainee"))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("MAGNUS_AUTH_TOKEN=")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, not(containsString("Max-Age="))))
                .andReturn();

        Cookie authCookie = loginResult.getResponse().getCookie(CookieAuthFilter.AUTH_COOKIE_NAME);

        mockMvc.perform(get("/api/v1/auth/me").cookie(authCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("demo@example.com"));

        mockMvc.perform(get("/api/v1/employees").cookie(authCookie))
                .andExpect(status().isOk());
    }

    @Test
    void login_withRememberMeShouldSetPersistentCookieMaxAge() throws Exception {
        LoginRequest request = new LoginRequest("demo@example.com", "secret123", true, LoginType.USER);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=604800")));
    }

    @Test
    void login_shouldRejectInvalidCredentialsAndNonAdminOnAdminLogin() throws Exception {
        LoginRequest badPassword = new LoginRequest("demo@example.com", "wrong", false, LoginType.USER);
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badPassword)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password."));

        LoginRequest nonAdmin = new LoginRequest("demo@example.com", "secret123", false, LoginType.ADMIN);
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(nonAdmin)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("Administrator")));

        LoginRequest validAdmin = new LoginRequest("admin@example.com", "admin123", false, LoginType.ADMIN);
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validAdmin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void logout_shouldClearAuthCookie() throws Exception {
        mockMvc.perform(post("/api/v1/auth/logout"))
                .andExpect(status().isNoContent())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")));
    }

    @Test
    void forgotPassword_shouldReturnHonestGuidance() throws Exception {
        ForgotPasswordRequest request = new ForgotPasswordRequest("demo@example.com");

        mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", containsString("demo@example.com")));
    }
}

