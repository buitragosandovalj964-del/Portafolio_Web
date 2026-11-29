package com.pulso.sale.dto;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.sale.entity.SaleStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Detalle completo de una venta. */
public record SaleResponse(
        Long id,
        long number,
        SaleStatus status,
        PaymentMethod paymentMethod,
        BigDecimal subtotal,
        BigDecimal discount,
        BigDecimal taxAmount,
        BigDecimal total,
        Long customerId,
        String customerName,
        Long userId,
        String userName,
        String cancelReason,
        Instant cancelledAt,
        Instant createdAt,
        List<Item> items) {

    public record Item(Long productId, String productName, int quantity, BigDecimal unitPrice,
                       BigDecimal taxRate, BigDecimal lineTotal) {
    }
}
