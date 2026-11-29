package com.pulso.inventory.dto;

import com.pulso.inventory.entity.MovementType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Movimiento manual de inventario.
 *  - ENTRY / EXIT: usan "quantity" (positiva).
 *  - ADJUSTMENT: usa "newStock" (conteo físico real); el sistema calcula la diferencia.
 */
public record MovementRequest(
        @NotNull(message = "El producto es obligatorio") Long productId,
        @NotNull(message = "El tipo de movimiento es obligatorio") MovementType type,
        @Min(value = 1, message = "La cantidad debe ser mayor a 0") Integer quantity,
        @Min(value = 0, message = "El stock no puede ser negativo") Integer newStock,
        @Size(max = 300) String reason,
        Long supplierId) {
}
