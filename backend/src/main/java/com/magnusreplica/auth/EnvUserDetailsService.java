package com.magnusreplica.auth;

import com.magnusreplica.auth.AuthProperties.UserAccount;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EnvUserDetailsService implements UserDetailsService {

    private static final Logger log = LoggerFactory.getLogger(EnvUserDetailsService.class);

    private final Map<String, AppUserDetails> usersByEmail = new ConcurrentHashMap<>();

    public EnvUserDetailsService(AuthProperties authProperties, PasswordEncoder passwordEncoder) {
        registerAccount(authProperties.getDemoUser(), "USER", "JALA Trainee", passwordEncoder);
        registerAccount(authProperties.getAdminUser(), "ADMIN", "Administrator", passwordEncoder);

        if (usersByEmail.isEmpty()) {
            log.warn("No demo or admin accounts configured. Set DEMO_USER_EMAIL / DEMO_USER_PASSWORD in your environment.");
        }
    }

    private void registerAccount(
            UserAccount account,
            String role,
            String defaultDisplayName,
            PasswordEncoder passwordEncoder
    ) {
        if (account == null
                || account.getEmail() == null || account.getEmail().isBlank()
                || account.getPassword() == null || account.getPassword().isBlank()) {
            return;
        }

        String normalizedEmail = account.getEmail().trim().toLowerCase(Locale.ROOT);
        String rawOrHashed = account.getPassword().trim();
        String passwordHash = isBcryptHash(rawOrHashed) ? rawOrHashed : passwordEncoder.encode(rawOrHashed);
        String displayName = (account.getDisplayName() != null && !account.getDisplayName().isBlank())
                ? account.getDisplayName().trim()
                : defaultDisplayName;

        usersByEmail.put(normalizedEmail, new AppUserDetails(normalizedEmail, passwordHash, displayName, role));
    }

    private boolean isBcryptHash(String value) {
        return value.startsWith("$2a$") || value.startsWith("$2b$") || value.startsWith("$2y$");
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        if (username == null || username.isBlank()) {
            throw new UsernameNotFoundException("Email is required");
        }
        String normalized = username.trim().toLowerCase(Locale.ROOT);
        AppUserDetails user = usersByEmail.get(normalized);
        if (user == null) {
            throw new UsernameNotFoundException("User not found: " + normalized);
        }
        return user;
    }
}

