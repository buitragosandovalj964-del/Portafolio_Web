package com.pulso.sale;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.pulso.common.exception.BusinessRuleException;
import com.pulso.sale.service.SaleCalculator;
import com.pulso.user.entity.Role;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cálculos de venta")
class SaleCalculatorTest {

    private final SaleCalculator calculadora = new SaleCalculator();

    @Test
    @DisplayName("el total de línea es precio x cantidad")
    void totalDeLinea() {
        assertThat(calculadora.totalDeLinea(new BigDecimal("4200"), 3)).isEqualByComparingTo("12600.00");
    }

    @Test
    @DisplayName("el IVA se extrae del precio (precio con IVA incluido): 11900 al 19% contiene 1900")
    void ivaIncluidoAl19() {
        assertThat(calculadora.ivaIncluido(new BigDecimal("11900"), new BigDecimal("19"))).isEqualByComparingTo("1900.00");
    }

    @Test
    @DisplayName("un producto exento (0%) no contiene IVA")
    void ivaExento() {
        assertThat(calculadora.ivaIncluido(new BigDecimal("4800"), BigDecimal.ZERO)).isEqualByComparingTo("0.00");
    }

    @Test
    @DisplayName("sin descuento: total = subtotal")
    void totalesSinDescuento() {
        var totales = calculadora.totales(
                List.of(new BigDecimal("11900.00"), new BigDecimal("4800.00")),
                List.of(new BigDecimal("1900.00"), BigDecimal.ZERO), null, Role.MANAGER);

        assertThat(totales.subtotal()).isEqualByComparingTo("16700.00");
        assertThat(totales.descuento()).isEqualByComparingTo("0.00");
        assertThat(totales.total()).isEqualByComparingTo("16700.00");
        assertThat(totales.iva()).isEqualByComparingTo("1900.00");
    }

    @Test
    @DisplayName("el descuento reduce el total y el IVA proporcionalmente")
    void descuentoReduceIva() {
        var totales = calculadora.totales(List.of(new BigDecimal("10000.00")), List.of(new BigDecimal("1000.00")),
                new BigDecimal("2000"), Role.ADMIN);

        assertThat(totales.total()).isEqualByComparingTo("8000.00");
        assertThat(totales.iva()).isEqualByComparingTo("800.00");
    }

    @Test
    @DisplayName("el descuento no puede superar el subtotal")
    void descuentoMayorAlSubtotal() {
        assertThatThrownBy(() -> calculadora.totales(List.of(new BigDecimal("1000.00")), List.of(BigDecimal.ZERO),
                new BigDecimal("1500"), Role.ADMIN))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    @DisplayName("un cajero puede dar hasta 10% de descuento, no más")
    void limiteDeDescuentoDelCajero() {
        var permitido = calculadora.totales(List.of(new BigDecimal("10000.00")), List.of(BigDecimal.ZERO),
                new BigDecimal("1000"), Role.CASHIER);
        assertThat(permitido.total()).isEqualByComparingTo("9000.00");

        assertThatThrownBy(() -> calculadora.totales(List.of(new BigDecimal("10000.00")), List.of(BigDecimal.ZERO),
                new BigDecimal("1000.01"), Role.CASHIER))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("10%");
    }

    @Test
    @DisplayName("un gerente sí puede dar más del 10%")
    void gerenteSinLimiteDelCajero() {
        var totales = calculadora.totales(List.of(new BigDecimal("10000.00")), List.of(BigDecimal.ZERO),
                new BigDecimal("3000"), Role.MANAGER);
        assertThat(totales.total()).isEqualByComparingTo("7000.00");
    }
}
