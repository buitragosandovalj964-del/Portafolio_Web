package com.pulso.user.dto;

import com.pulso.common.validation.PasswordRules;
import com.pulso.user.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 120) String fullName,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo inválido") @Size(max = 160) String email,
        @NotBlank(message = "La contraseña es obligatoria")
        @Pattern(regexp = PasswordRules.PATRON, message = PasswordRules.MENSAJE) String password,
        @NotNull(message = "El rol es obligatorio") Role role) {
}
