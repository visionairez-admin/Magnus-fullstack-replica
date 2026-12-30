package com.magnusreplica.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.auth")
public class AuthProperties {

    private String tokenSecret = "";
    private boolean cookieSecure = false;
    private long sessionTtlSeconds = 7200;
    private long rememberMeTtlSeconds = 604800;
    private UserAccount demoUser = new UserAccount();
    private UserAccount adminUser = new UserAccount();

    public String getTokenSecret() {
        return tokenSecret;
    }

    public void setTokenSecret(String tokenSecret) {
        this.tokenSecret = tokenSecret;
    }

    public boolean isCookieSecure() {
        return cookieSecure;
    }

    public void setCookieSecure(boolean cookieSecure) {
        this.cookieSecure = cookieSecure;
    }

    public long getSessionTtlSeconds() {
        return sessionTtlSeconds;
    }

    public void setSessionTtlSeconds(long sessionTtlSeconds) {
        this.sessionTtlSeconds = sessionTtlSeconds;
    }

    public long getRememberMeTtlSeconds() {
        return rememberMeTtlSeconds;
    }

    public void setRememberMeTtlSeconds(long rememberMeTtlSeconds) {
        this.rememberMeTtlSeconds = rememberMeTtlSeconds;
    }

    public UserAccount getDemoUser() {
        return demoUser;
    }

    public void setDemoUser(UserAccount demoUser) {
        this.demoUser = demoUser;
    }

    public UserAccount getAdminUser() {
        return adminUser;
    }

    public void setAdminUser(UserAccount adminUser) {
        this.adminUser = adminUser;
    }

    public static class UserAccount {
        private String email = "";
        private String password = "";
        private String displayName = "";

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getDisplayName() {
            return displayName;
        }

        public void setDisplayName(String displayName) {
            this.displayName = displayName;
        }
    }
}

