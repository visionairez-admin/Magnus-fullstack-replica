package com.magnusreplica.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.magnusreplica.auth.TokenService.TokenClaims;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class TokenServiceTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void createAndVerifyToken_shouldSucceedForValidToken() {
        AuthProperties props = new AuthProperties();
        props.setTokenSecret("test-secret-key-at-least-32-characters-long");
        TokenService service = new TokenService(props, objectMapper);

        AppUserDetails user = new AppUserDetails("training@jalaacademy.com", "hash", "JALA Trainee", "USER");
        String token = service.createToken(user, Instant.now().plusSeconds(3600));

        Optional<TokenClaims> claims = service.parseAndVerify(token);
        assertThat(claims).isPresent();
        assertThat(claims.get().sub()).isEqualTo("training@jalaacademy.com");
        assertThat(claims.get().name()).isEqualTo("JALA Trainee");
        assertThat(claims.get().role()).isEqualTo("USER");
    }

    @Test
    void parseAndVerify_shouldRejectExpiredOrTamperedToken() {
        AuthProperties props = new AuthProperties();
        props.setTokenSecret("test-secret-key-at-least-32-characters-long");
        TokenService service = new TokenService(props, objectMapper);

        AppUserDetails user = new AppUserDetails("training@jalaacademy.com", "hash", "JALA Trainee", "USER");
        String expired = service.createToken(user, Instant.now().minusSeconds(10));
        assertThat(service.parseAndVerify(expired)).isEmpty();

        String valid = service.createToken(user, Instant.now().plusSeconds(3600));
        String tampered = valid + "x";
        assertThat(service.parseAndVerify(tampered)).isEmpty();
    }
}

