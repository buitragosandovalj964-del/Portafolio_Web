package com.pulso.auth.controller;

import com.pulso.auth.dto.AuthResponse;
import com.pulso.auth.dto.AuthResult;
import com.pulso.auth.dto.LoginRequest;
import com.pulso.auth.dto.RegisterBusinessRequest;
import com.pulso.auth.dto.SessionResponse;
import com.pulso.auth.service.AuthService;
import com.pulso.common.security.CurrentUser;
import com.pulso.config.AppProperties;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Autenticación")
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    static final String COOKIE_REFRESH = "pulso_refresh";
    private static final String RUTA_COOKIE = "/api/v1/auth";

    private final AuthService servicio;
    private final AppProperties.Security seguridad;
    private final AppProperties.Jwt jwt;

    public AuthController(AuthService servicio, AppProperties.Security seguridad, AppProperties.Jwt jwt) {
        this.servicio = servicio;
        this.seguridad = seguridad;
        this.jwt = jwt;
    }

    @PostMapping("/register-business")
    public ResponseEntity<AuthResponse> registrarNegocio(@Valid @RequestBody RegisterBusinessRequest solicitud) {
        return responderConSesion(HttpStatus.CREATED, servicio.registrarNegocio(solicitud));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> iniciarSesion(@Valid @RequestBody LoginRequest solicitud,
                                                      HttpServletRequest peticion) {
        return responderConSesion(HttpStatus.OK, servicio.iniciarSesion(solicitud, peticion.getRemoteAddr()));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> renovar(@CookieValue(name = COOKIE_REFRESH, required = false) String refreshToken) {
        return responderConSesion(HttpStatus.OK, servicio.renovarSesion(refreshToken));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> cerrarSesion(@CookieValue(name = COOKIE_REFRESH, required = false) String refreshToken) {
        servicio.cerrarSesion(refreshToken);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, construirCookie("", Duration.ZERO).toString())
                .build();
    }

    @GetMapping("/me")
    public SessionResponse sesionActual() {
        return servicio.sesionActual(CurrentUser.get());
    }

    private ResponseEntity<AuthResponse> responderConSesion(HttpStatus estado, AuthResult resultado) {
        ResponseCookie cookie = construirCookie(resultado.refreshToken(), Duration.ofDays(jwt.refreshTokenDays()));
        return ResponseEntity.status(estado)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(resultado.respuesta());
    }

    /** HttpOnly: JavaScript no puede leerla. Strict + ruta acotada: solo viaja a /api/v1/auth desde el mismo sitio. */
    private ResponseCookie construirCookie(String valor, Duration duracion) {
        return ResponseCookie.from(COOKIE_REFRESH, valor)
                .httpOnly(true)
                .secure(seguridad.cookieSecure())
                .sameSite("Strict")
                .path(RUTA_COOKIE)
                .maxAge(duracion)
                .build();
    }
}
