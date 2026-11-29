package com.pulso.customer.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record CustomerResponse(
        Long id,
        String name,
        String phone,
        String email,
        String document,
        boolean active,
        BigDecimal totalPurchased,
        long purchaseCount,
        Instant lastPurchaseAt) {
}
