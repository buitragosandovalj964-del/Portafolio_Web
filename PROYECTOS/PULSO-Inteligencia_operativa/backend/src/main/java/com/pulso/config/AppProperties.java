package com.pulso.config;

import java.time.ZoneId;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** Propiedades tipadas de la aplicación (se leen de application.properties / variables de entorno). */
public final class AppProperties {

    private AppProperties() {
    }

    @ConfigurationProperties("pulso.jwt")
    public record Jwt(String secret, long accessTokenMinutes, long refreshTokenDays) {
    }

    @ConfigurationProperties("pulso.security")
    public record Security(boolean cookieSecure, List<String> allowedOrigins) {
    }

    @ConfigurationProperties("pulso.business")
    public record Negocio(ZoneId timezone) {
    }

    @ConfigurationProperties("pulso.demo-data")
    /** days: días de historia a generar. startDelaySeconds: espera antes de empezar (deja que la app quede "Live" primero). */
    public record DemoData(boolean enabled, @DefaultValue("60") int days, @DefaultValue("0") int startDelaySeconds) {
    }
}
