package com.pulso.sale.dto;

import com.pulso.common.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

/**
 * Solicitud de venta. A propósito NO incluye precios ni totales: el backend los calcula
 * desde la base de datos, para que nadie pueda manipularlos desde el navegador.
 */
public record CreateSaleRequest(
        Long customerId,
        @NotNull(message = "El método de pago es obligatorio") PaymentMethod paymentMethod,
        @DecimalMin(value = "0.00", message = "El descuento no puede ser negativo") BigDecimal discount,
        @NotEmpty(message = "La venta debe tener al menos un producto")
        @Size(max = 100, message = "Una venta admite máximo 100 líneas") List<@Valid Item> items) {

    public record Item(
            @NotNull(message = "El producto es obligatorio") Long productId,
            @NotNull @Min(value = 1, message = "La cantidad debe ser mayor a 0")
            @Max(value = 10000, message = "Cantidad demasiado alta") Integer quantity) {
    }
}
