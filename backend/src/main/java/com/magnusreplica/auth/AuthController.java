package com.magnusreplica.auth;

import com.magnusreplica.auth.dto.AuthUserResponse;
import com.magnusreplica.auth.dto.ForgotPasswordRequest;
import com.magnusreplica.auth.dto.ForgotPasswordResponse;
import com.magnusreplica.auth.dto.LoginRequest;
import com.magnusreplica.auth.dto.LoginType;
import com.magnusreplica.common.dto.ErrorResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Login, logout, session check, and password reset guidance")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final TokenService tokenService;
    private final AuthProperties authProperties;

    public AuthController(
            AuthenticationManager authenticationManager,
            TokenService tokenService,
            AuthProperties authProperties
    ) {
        this.authenticationManager = authenticationManager;
        this.tokenService = tokenService;
        this.authProperties = authProperties;
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user or admin and set HttpOnly session cookie")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Authenticated successfully"),
            @ApiResponse(responseCode = "400", description = "Validation error"),
            @ApiResponse(responseCode = "401", description = "Invalid credentials or role mismatch")
    })
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
            );
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ErrorResponse.of(
                            HttpStatus.UNAUTHORIZED.value(),
                            "Unauthorized",
                            "Invalid email or password.",
                            httpRequest.getRequestURI()
                    ));
        }

        AppUserDetails user = (AppUserDetails) authentication.getPrincipal();
        LoginType requestedType = request.loginType() != null ? request.loginType() : LoginType.USER;
        if (requestedType == LoginType.ADMIN && !"ADMIN".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ErrorResponse.of(
                            HttpStatus.UNAUTHORIZED.value(),
                            "Unauthorized",
                            "Administrator credentials are required for Admin Login.",
                            httpRequest.getRequestURI()
                    ));
        }

        long ttlSeconds = request.rememberMe()
                ? authProperties.getRememberMeTtlSeconds()
                : authProperties.getSessionTtlSeconds();
        Instant expiresAt = Instant.now().plusSeconds(ttlSeconds);
        String token = tokenService.createToken(user, expiresAt);

        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from(CookieAuthFilter.AUTH_COOKIE_NAME, token)
                .httpOnly(true)
                .secure(authProperties.isCookieSecure())
                .path("/")
                .sameSite("Lax");

        if (request.rememberMe()) {
            cookieBuilder.maxAge(Duration.ofSeconds(ttlSeconds));
        }

        httpResponse.addHeader(HttpHeaders.SET_COOKIE, cookieBuilder.build().toString());
        return ResponseEntity.ok(new AuthUserResponse(user.getEmail(), user.getDisplayName(), user.getRole(), expiresAt));
    }

    @PostMapping("/logout")
    @Operation(summary = "Clear authentication session cookie")
    @ApiResponse(responseCode = "204", description = "Logged out")
    public ResponseEntity<Void> logout(HttpServletResponse httpResponse) {
        ResponseCookie cleared = ResponseCookie.from(CookieAuthFilter.AUTH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(authProperties.isCookieSecure())
                .path("/")
                .sameSite("Lax")
                .maxAge(0)
                .build();
        httpResponse.addHeader(HttpHeaders.SET_COOKIE, cleared.toString());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Authenticated session active"),
            @ApiResponse(responseCode = "401", description = "Not authenticated or session expired")
    })
    public ResponseEntity<AuthUserResponse> me(@AuthenticationPrincipal AppUserDetails user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(new AuthUserResponse(user.getEmail(), user.getDisplayName(), user.getRole(), null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Handle password reset requests for local environment accounts")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Guidance returned"),
            @ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ForgotPasswordResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return new ForgotPasswordResponse(
                "Self-service email delivery is not configured in this local replica. "
                        + "Please contact your administrator or update the configured account environment variables to reset access for "
                        + request.email().trim().toLowerCase(Locale.ROOT) + "."
        );
    }
}
