package com.pulso.analytics.dto;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.expense.dto.ExpenseResponse;
import com.pulso.expense.entity.ExpenseCategory;
import com.pulso.product.dto.ProductResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Objetos de lectura (solo lectura, sin entidades) que devuelven el dashboard y los reportes. */
public final class AnalyticsDtos {

    private AnalyticsDtos() {
    }

    /**
     * Indicadores del periodo.
     * grossProfitEstimated = ventas netas de IVA - costo de compra de lo vendido.
     * NO es utilidad neta contable: no descuenta gastos, nómina ni impuestos sobre la renta.
     */
    public record Summary(
            BigDecimal totalSales,
            long transactions,
            BigDecimal averageTicket,
            long unitsSold,
            BigDecimal expensesTotal,
            BigDecimal grossProfitEstimated,
            long lowStockCount) {
    }

    public record TrendPoint(LocalDate period, BigDecimal total, long transactions) {
    }

    public record ProductSales(Long productId, String name, long units, BigDecimal revenue, BigDecimal estimatedMargin) {
    }

    public record CategorySales(String category, long units, BigDecimal revenue) {
    }

    public record PaymentMethodSales(PaymentMethod method, long transactions, BigDecimal total) {
    }

    public record ExpenseByCategory(ExpenseCategory category, BigDecimal total) {
    }

    public record LowPerformer(Long productId, String name, long units, int stock) {
    }

    public record DashboardResponse(
            LocalDate from,
            LocalDate to,
            Summary summary,
            Summary previousPeriod,
            List<TrendPoint> trend,
            List<ProductSales> topProducts,
            List<PaymentMethodSales> paymentMethods,
            List<ProductResponse> lowStockProducts,
            List<ExpenseResponse> upcomingExpenses) {
    }
}
