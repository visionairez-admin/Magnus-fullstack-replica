package com.magnusreplica.common.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI magnusReplicaOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Magnus Replica API")
                        .version("v1")
                        .description("REST API for Magnus Replica (Employee CRUD with soft delete/restore, Skills, and future More modules)."));
    }
}

