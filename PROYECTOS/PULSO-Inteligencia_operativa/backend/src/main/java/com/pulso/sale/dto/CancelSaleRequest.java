package com.pulso.sale.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelSaleRequest(
        @NotBlank(message = "El motivo de anulación es obligatorio") @Size(max = 250) String reason) {
}
