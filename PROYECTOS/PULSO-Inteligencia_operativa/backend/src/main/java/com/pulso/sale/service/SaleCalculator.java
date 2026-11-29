package com.pulso.sale.service;

import com.pulso.common.exception.BusinessRuleException;
import com.pulso.user.entity.Role;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import org.springframework.stereotype.Component;

/**
 * Cálculos monetarios de una venta. Es lógica pura (sin base de datos) para poder probarla fácilmente.
 *
 * Convención: el precio de venta INCLUYE el IVA. Por eso el IVA no se suma al total:
 * se extrae del precio (IVA incluido = total - total / (1 + tarifa)).
 */
@Component
public class SaleCalculator {

    /** Un cajero solo puede dar hasta este porcentaje de descuento sobre el subtotal. */
    static final BigDecimal DESCUENTO_MAXIMO_CAJERO = new BigDecimal("0.10");

    private static final BigDecimal CIEN = new BigDecimal("100");

    public record Totales(BigDecimal subtotal, BigDecimal descuento, BigDecimal iva, BigDecimal total) {
    }

    public BigDecimal totalDeLinea(BigDecimal precioUnitario, int cantidad) {
        return precioUnitario.multiply(BigDecimal.valueOf(cantidad)).setScale(2, RoundingMode.HALF_UP);
    }

    /** IVA contenido dentro del total de una línea. */
    public BigDecimal ivaIncluido(BigDecimal totalLinea, BigDecimal tarifaIva) {
        BigDecimal divisor = BigDecimal.ONE.add(tarifaIva.divide(CIEN, 6, RoundingMode.HALF_UP));
        BigDecimal base = totalLinea.divide(divisor, 2, RoundingMode.HALF_UP);
        return totalLinea.subtract(base);
    }

    public Totales totales(Collection<BigDecimal> totalesDeLinea, Collection<BigDecimal> ivasDeLinea,
                           BigDecimal descuentoSolicitado, Role rolDelVendedor) {
        BigDecimal subtotal = totalesDeLinea.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal ivaBruto = ivasDeLinea.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal descuento = descuentoSolicitado == null
                ? BigDecimal.ZERO : descuentoSolicitado.setScale(2, RoundingMode.HALF_UP);

        if (descuento.compareTo(subtotal) > 0) {
            throw new BusinessRuleException("El descuento no puede superar el subtotal");
        }
        if (rolDelVendedor == Role.CASHIER
                && descuento.compareTo(subtotal.multiply(DESCUENTO_MAXIMO_CAJERO).setScale(2, RoundingMode.HALF_UP)) > 0) {
            throw new BusinessRuleException("Un cajero puede aplicar como máximo un 10% de descuento");
        }

        BigDecimal total = subtotal.subtract(descuento);
        // El descuento reduce también la base gravable: el IVA se ajusta proporcionalmente.
        BigDecimal iva = subtotal.signum() == 0 ? BigDecimal.ZERO
                : ivaBruto.multiply(total).divide(subtotal, 2, RoundingMode.HALF_UP);
        return new Totales(subtotal, descuento, iva, total);
    }
}
