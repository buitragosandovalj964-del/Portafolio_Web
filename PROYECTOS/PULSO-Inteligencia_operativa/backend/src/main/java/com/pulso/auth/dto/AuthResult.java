package com.pulso.auth.dto;

/** Resultado interno del servicio: la respuesta pública más el refresh token que el controlador pondrá en la cookie. */
public record AuthResult(AuthResponse respuesta, String refreshToken) {
}
