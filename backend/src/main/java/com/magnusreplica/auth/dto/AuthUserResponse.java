package com.magnusreplica.auth.dto;

import java.time.Instant;

public record AuthUserResponse(
        String email,
        String displayName,
        String role,
        Instant expiresAt
) {
}

