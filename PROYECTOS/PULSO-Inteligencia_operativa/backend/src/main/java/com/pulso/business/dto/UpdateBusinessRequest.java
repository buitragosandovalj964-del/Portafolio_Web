package com.pulso.business.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateBusinessRequest(
        @NotBlank(message = "El nombre del negocio es obligatorio") @Size(max = 120) String name,
        @Size(max = 30) String taxId,
        @Size(max = 30) String phone,
        @Size(max = 200) String address) {
}
