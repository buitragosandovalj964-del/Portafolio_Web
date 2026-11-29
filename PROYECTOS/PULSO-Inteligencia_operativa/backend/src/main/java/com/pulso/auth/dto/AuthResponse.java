package com.pulso.auth.dto;

/** Cuerpo de respuesta de login/refresh. El refresh token NO va aquí: viaja en cookie HttpOnly. */
public record AuthResponse(String accessToken, long expiresInSeconds, SessionResponse session) {
}
