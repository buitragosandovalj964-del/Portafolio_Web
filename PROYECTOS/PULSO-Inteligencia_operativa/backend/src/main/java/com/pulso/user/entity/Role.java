package com.pulso.user.entity;

/**
 * Roles del sistema. Los permisos se aplican en el backend con @PreAuthorize
 * (el frontend solo oculta botones por comodidad, nunca es la barrera de seguridad).
 */
public enum Role {
    ADMIN,
    MANAGER,
    CASHIER
}
