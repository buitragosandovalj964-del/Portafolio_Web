package com.pulso.common.validation;

/** Regla única de contraseñas, compartida por todos los DTOs que la reciben. */
public final class PasswordRules {

    /** Mínimo 8 caracteres, al menos una letra y un número. Máximo 72 (límite real de BCrypt). */
    public static final String PATRON = "^(?=.*[A-Za-z])(?=.*\\d).{8,72}$";

    public static final String MENSAJE = "La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número";

    private PasswordRules() {
    }
}
