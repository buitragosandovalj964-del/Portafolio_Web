package com.pulso.auth.service;

import com.pulso.auth.dto.AuthResponse;
import com.pulso.auth.dto.AuthResult;
import com.pulso.auth.dto.LoginRequest;
import com.pulso.auth.dto.RegisterBusinessRequest;
import com.pulso.auth.dto.SessionResponse;
import com.pulso.auth.entity.RefreshToken;
import com.pulso.auth.repository.RefreshTokenRepository;
import com.pulso.auth.security.JwtService;
import com.pulso.business.dto.BusinessResponse;
import com.pulso.business.entity.Business;
import com.pulso.business.repository.BusinessRepository;
import com.pulso.common.exception.ConflictException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.config.AppProperties;
import com.pulso.user.dto.UserResponse;
import com.pulso.user.entity.Role;
import com.pulso.user.entity.User;
import com.pulso.user.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.HexFormat;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Registro, login, renovación y cierre de sesión.
 *
 * Estrategia de tokens:
 *  - Access token (JWT, 15 min): el frontend lo guarda SOLO en memoria. Así un XSS no puede leerlo del almacenamiento.
 *  - Refresh token (aleatorio, 7 días): cookie HttpOnly, no accesible desde JavaScript. Se rota en cada uso.
 *    Si se intenta reutilizar uno ya rotado, se revocan todas las sesiones del usuario (posible robo).
 */
@Service
public class AuthService {

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final UserRepository usuarios;
    private final BusinessRepository negocios;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder codificador;
    private final JwtService jwtService;
    private final LoginAttemptLimiter limitador;
    private final AppProperties.Jwt propiedadesJwt;
    private final Clock reloj;

    public AuthService(UserRepository usuarios, BusinessRepository negocios, RefreshTokenRepository refreshTokens,
                       PasswordEncoder codificador, JwtService jwtService, LoginAttemptLimiter limitador,
                       AppProperties.Jwt propiedadesJwt, Clock reloj) {
        this.usuarios = usuarios;
        this.negocios = negocios;
        this.refreshTokens = refreshTokens;
        this.codificador = codificador;
        this.jwtService = jwtService;
        this.limitador = limitador;
        this.propiedadesJwt = propiedadesJwt;
        this.reloj = reloj;
    }

    @Transactional
    public AuthResult registrarNegocio(RegisterBusinessRequest solicitud) {
        String correo = solicitud.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(correo)) {
            throw new ConflictException("Ya existe una cuenta con ese correo");
        }
        Business negocio = new Business();
        negocio.setName(solicitud.businessName().trim());
        negocios.save(negocio);

        User administrador = new User();
        administrador.setBusinessId(negocio.getId());
        administrador.setFullName(solicitud.fullName().trim());
        administrador.setEmail(correo);
        administrador.setPasswordHash(codificador.encode(solicitud.password()));
        administrador.setRole(Role.ADMIN);
        usuarios.save(administrador);

        return emitirSesion(administrador, negocio);
    }

    @Transactional(noRollbackFor = BadCredentialsException.class)
    public AuthResult iniciarSesion(LoginRequest solicitud, String direccionIp) {
        String correo = solicitud.email().trim().toLowerCase();
        String claveLimite = correo + "|" + direccionIp;
        limitador.verificarPermitido(claveLimite);

        User usuario = usuarios.findByEmailIgnoreCase(correo).orElse(null);
        boolean valido = usuario != null && usuario.isActive()
                && codificador.matches(solicitud.password(), usuario.getPasswordHash());
        if (!valido) {
            limitador.registrarFallo(claveLimite);
            throw new BadCredentialsException("Credenciales inválidas");
        }
        limitador.limpiar(claveLimite);
        return emitirSesion(usuario, buscarNegocio(usuario.getBusinessId()));
    }

    /** noRollbackFor: si detectamos reutilización, la revocación masiva debe persistir aunque lancemos error. */
    @Transactional(noRollbackFor = BadCredentialsException.class)
    public AuthResult renovarSesion(String refreshTokenCrudo) {
        if (refreshTokenCrudo == null || refreshTokenCrudo.isBlank()) {
            throw new BadCredentialsException("Sin sesión");
        }
        RefreshToken guardado = refreshTokens.findByTokenHash(calcularHash(refreshTokenCrudo))
                .orElseThrow(() -> new BadCredentialsException("Sesión inválida"));

        if (guardado.isRevoked()) {
            refreshTokens.revocarTodosDelUsuario(guardado.getUserId());
            throw new BadCredentialsException("Sesión inválida");
        }
        if (guardado.getExpiresAt().isBefore(reloj.instant())) {
            throw new BadCredentialsException("Sesión expirada");
        }
        User usuario = usuarios.findById(guardado.getUserId())
                .filter(User::isActive)
                .orElseThrow(() -> new BadCredentialsException("Sesión inválida"));

        guardado.setRevoked(true); // rotación: el token usado ya no sirve
        return emitirSesion(usuario, buscarNegocio(usuario.getBusinessId()));
    }

    @Transactional
    public void cerrarSesion(String refreshTokenCrudo) {
        if (refreshTokenCrudo == null || refreshTokenCrudo.isBlank()) {
            return;
        }
        refreshTokens.findByTokenHash(calcularHash(refreshTokenCrudo)).ifPresent(token -> token.setRevoked(true));
    }

    @Transactional(readOnly = true)
    public SessionResponse sesionActual(AuthenticatedUser actor) {
        User usuario = usuarios.findByIdAndBusinessId(actor.userId(), actor.businessId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario"));
        return new SessionResponse(UserResponse.from(usuario),
                BusinessResponse.from(buscarNegocio(usuario.getBusinessId())));
    }

    private AuthResult emitirSesion(User usuario, Business negocio) {
        String refreshCrudo = generarTokenAleatorio();
        refreshTokens.save(new RefreshToken(usuario.getId(), calcularHash(refreshCrudo),
                reloj.instant().plus(Duration.ofDays(propiedadesJwt.refreshTokenDays()))));

        SessionResponse sesion = new SessionResponse(UserResponse.from(usuario), BusinessResponse.from(negocio));
        AuthResponse respuesta = new AuthResponse(jwtService.generarAccessToken(usuario),
                jwtService.segundosDeVida(), sesion);
        return new AuthResult(respuesta, refreshCrudo);
    }

    private Business buscarNegocio(Long businessId) {
        return negocios.findById(businessId).orElseThrow(() -> new ResourceNotFoundException("Negocio"));
    }

    private String generarTokenAleatorio() {
        byte[] bytes = new byte[32];
        ALEATORIO.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String calcularHash(String token) {
        try {
            byte[] resumen = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(resumen);
        } catch (NoSuchAlgorithmException excepcion) {
            throw new IllegalStateException("SHA-256 no disponible", excepcion);
        }
    }
}
