package ch.basketflow;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class HttpSecurityConfiguration {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http.csrf(csrf -> csrf.ignoringRequestMatchers("/api/v1/fulfillment/options"))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/v3/api-docs",
                        "/v3/api-docs/**", "/swagger-ui/**", "/api/v1/products", "/api/v1/warehouses", "/api/v1/availability", "/api/v1/delivery-slots", "/media/*.webp").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/fulfillment/options").permitAll()
                .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()
                .anyRequest().denyAll())
            .build();
    }
}
