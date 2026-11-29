package com.pulso.auth.security;

import com.pulso.common.security.AuthenticatedUser;
import com.pulso.config.AppProperties;
import com.pulso.user.entity.Role;
import com.pulso.user.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/**
 * Emite y valida los access tokens (JWT firmados con HS256).
 * Son de vida corta (15 min por defecto): si uno se roba, caduca rápido.
 */
@Service
public class JwtService {

    private static final String CLAIM_NEGOCIO = "bid";
    private static final String CLAIM_ROL = "role";

    private final SecretKey clave;
    private final Duration duracion;
    private final Clock reloj;

    public JwtService(AppProperties.Jwt propiedades, Clock reloj) {
        byte[] bytes = propiedades.secret().getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("PULSO_JWT_SECRET debe tener al menos 32 caracteres");
        }
        this.clave = Keys.hmacShaKeyFor(bytes);
        this.duracion = Duration.ofMinutes(propiedades.accessTokenMinutes());
        this.reloj = reloj;
    }

    public String generarAccessToken(User usuario) {
        Instant ahora = reloj.instant();
        return Jwts.builder()
                .subject(String.valueOf(usuario.getId()))
                .claim(CLAIM_NEGOCIO, usuario.getBusinessId())
                .claim(CLAIM_ROL, usuario.getRole().name())
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plus(duracion)))
                .signWith(clave)
                .compact();
    }

    public long segundosDeVida() {
        return duracion.toSeconds();
    }

    /** Devuelve la identidad si el token es válido y no ha expirado; vacío en cualquier otro caso. */
    public Optional<AuthenticatedUser> validar(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(clave)
                    .clock(() -> Date.from(reloj.instant()))
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Optional.of(new AuthenticatedUser(
                    Long.valueOf(claims.getSubject()),
                    claims.get(CLAIM_NEGOCIO, Long.class),
                    Role.valueOf(claims.get(CLAIM_ROL, String.class))));
        } catch (JwtException | IllegalArgumentException excepcion) {
            return Optional.empty();
        }
    }
}
