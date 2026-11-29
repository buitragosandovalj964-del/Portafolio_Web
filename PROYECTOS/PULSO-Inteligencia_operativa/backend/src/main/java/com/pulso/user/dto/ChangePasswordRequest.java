package com.pulso.user.dto;

import com.pulso.common.validation.PasswordRules;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ChangePasswordRequest(
        @NotBlank(message = "La contraseña actual es obligatoria") String currentPassword,
        @NotBlank(message = "La nueva contraseña es obligatoria")
        @Pattern(regexp = PasswordRules.PATRON, message = PasswordRules.MENSAJE) String newPassword) {
}
