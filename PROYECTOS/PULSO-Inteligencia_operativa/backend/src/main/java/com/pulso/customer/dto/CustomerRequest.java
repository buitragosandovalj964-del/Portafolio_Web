package com.pulso.customer.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 120) String name,
        @Size(max = 30) String phone,
        @Email(message = "Correo inválido") @Size(max = 160) String email,
        @Size(max = 30) String document) {
}
