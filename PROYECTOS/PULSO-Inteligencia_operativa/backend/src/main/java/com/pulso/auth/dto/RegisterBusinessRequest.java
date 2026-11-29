package com.pulso.auth.dto;

import com.pulso.common.validation.PasswordRules;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Registro inicial: crea el negocio y su primer usuario (ADMIN). */
public record RegisterBusinessRequest(
        @NotBlank(message = "El nombre del negocio es obligatorio") @Size(max = 120) String businessName,
        @NotBlank(message = "Tu nombre es obligatorio") @Size(max = 120) String fullName,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo inválido") @Size(max = 160) String email,
        @NotBlank(message = "La contraseña es obligatoria")
        @Pattern(regexp = PasswordRules.PATRON, message = PasswordRules.MENSAJE) String password) {
}
