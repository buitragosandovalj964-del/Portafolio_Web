package com.pulso.product.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** Datos para crear o editar un producto. El stock NO se edita aquí: se mueve desde Inventario. */
public record ProductRequest(
        @NotBlank(message = "El SKU es obligatorio") @Size(max = 40) String sku,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 150) String name,
        @Size(max = 500) String description,
        @Size(max = 40) String barcode,
        @Size(max = 300) String imageUrl,
        @Size(max = 20) String unit,
        Long categoryId,
        @NotNull(message = "El precio de compra es obligatorio") @DecimalMin("0.00")
        @Digits(integer = 12, fraction = 2) BigDecimal costPrice,
        @NotNull(message = "El precio de venta es obligatorio") @DecimalMin("0.00")
        @Digits(integer = 12, fraction = 2) BigDecimal salePrice,
        @NotNull(message = "La tarifa de IVA es obligatoria") BigDecimal taxRate,
        @NotNull(message = "El stock mínimo es obligatorio") @Min(0) Integer minStock,
        @Min(value = 0, message = "El stock inicial no puede ser negativo") Integer initialStock) {
}
