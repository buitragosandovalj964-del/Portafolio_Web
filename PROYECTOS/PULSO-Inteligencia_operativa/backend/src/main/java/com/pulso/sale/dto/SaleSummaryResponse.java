package com.pulso.sale.dto;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.sale.entity.SaleStatus;
import java.math.BigDecimal;
import java.time.Instant;

/** Fila del historial de ventas (sin las líneas, para listar rápido). */
public record SaleSummaryResponse(
        Long id,
        long number,
        SaleStatus status,
        PaymentMethod paymentMethod,
        BigDecimal total,
        String customerName,
        String userName,
        Instant createdAt) {
}
