package com.pulso.common.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Acceso al usuario autenticado de la solicitud actual. */
public final class CurrentUser {

    private CurrentUser() {
    }

    public static AuthenticatedUser get() {
        Authentication autenticacion = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacion == null || !(autenticacion.getPrincipal() instanceof AuthenticatedUser usuario)) {
            throw new IllegalStateException("No hay un usuario autenticado en el contexto");
        }
        return usuario;
    }
}
