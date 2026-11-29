package com.pulso.inventory.dto;

import com.pulso.inventory.entity.MovementType;
import java.time.Instant;

public record MovementResponse(
        Long id,
        Long productId,
        String productName,
        String productSku,
        MovementType type,
        int quantityChange,
        int stockAfter,
        String reason,
        Long supplierId,
        String supplierName,
        Long saleId,
        String userName,
        Instant createdAt) {
}
