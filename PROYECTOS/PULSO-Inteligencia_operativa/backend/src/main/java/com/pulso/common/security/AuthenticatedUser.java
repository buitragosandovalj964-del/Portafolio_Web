package com.pulso.common.security;

import com.pulso.user.entity.Role;

/**
 * Identidad del usuario autenticado, extraída del JWT ya validado.
 * El businessId SIEMPRE se toma de aquí y nunca de lo que envíe el cliente.
 */
public record AuthenticatedUser(Long userId, Long businessId, Role role) {
}
