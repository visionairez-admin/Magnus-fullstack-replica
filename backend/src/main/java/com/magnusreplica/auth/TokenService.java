package com.magnusreplica.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

@Service
public class TokenService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();

    private final byte[] secretBytes;
    private final ObjectMapper objectMapper;

    public TokenService(AuthProperties authProperties, ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        String configuredSecret = authProperties.getTokenSecret();
        if (configuredSecret != null && !configuredSecret.isBlank()) {
            this.secretBytes = configuredSecret.getBytes(StandardCharsets.UTF_8);
        } else {
            byte[] randomBytes = new byte[32];
            new SecureRandom().nextBytes(randomBytes);
            this.secretBytes = randomBytes;
        }
    }

    public String createToken(AppUserDetails user, Instant expiresAt) {
        try {
            TokenClaims claims = new TokenClaims(
                    user.getEmail(),
                    user.getDisplayName(),
                    user.getRole(),
                    expiresAt.getEpochSecond()
            );
            String payloadB64 = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(claims));
            byte[] signature = sign(payloadB64.getBytes(StandardCharsets.UTF_8));
            return payloadB64 + "." + URL_ENCODER.encodeToString(signature);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to generate authentication token.", ex);
        }
    }

    public Optional<TokenClaims> parseAndVerify(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.split("\\.");
        if (parts.length != 2) {
            return Optional.empty();
        }

        try {
            byte[] expectedSig = sign(parts[0].getBytes(StandardCharsets.UTF_8));
            byte[] actualSig = URL_DECODER.decode(parts[1]);
            if (!MessageDigest.isEqual(expectedSig, actualSig)) {
                return Optional.empty();
            }

            byte[] payloadBytes = URL_DECODER.decode(parts[0]);
            TokenClaims claims = objectMapper.readValue(payloadBytes, TokenClaims.class);
            if (claims.exp() <= Instant.now().getEpochSecond()) {
                return Optional.empty();
            }
            return Optional.of(claims);
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private byte[] sign(byte[] data) throws GeneralSecurityException {
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        mac.init(new SecretKeySpec(secretBytes, HMAC_ALGORITHM));
        return mac.doFinal(data);
    }

    public record TokenClaims(String sub, String name, String role, long exp) {
    }
}

