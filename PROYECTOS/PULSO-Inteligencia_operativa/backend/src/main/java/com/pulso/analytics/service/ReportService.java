package com.pulso.analytics.service;

import com.pulso.analytics.dto.AnalyticsDtos.CategorySales;
import com.pulso.analytics.dto.AnalyticsDtos.ExpenseByCategory;
import com.pulso.analytics.dto.AnalyticsDtos.LowPerformer;
import com.pulso.analytics.dto.AnalyticsDtos.PaymentMethodSales;
import com.pulso.analytics.dto.AnalyticsDtos.ProductSales;
import com.pulso.analytics.dto.AnalyticsDtos.TrendPoint;
import com.pulso.analytics.repository.AnalyticsRepository;
import com.pulso.common.csv.CsvWriter;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.time.DateRange;
import com.pulso.config.AppProperties;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final AnalyticsRepository analitica;
    private final AppProperties.Negocio negocio;

    public ReportService(AnalyticsRepository analitica, AppProperties.Negocio negocio) {
        this.analitica = analitica;
        this.negocio = negocio;
    }

    public List<TrendPoint> tendenciaDeVentas(Long businessId, LocalDate desde, LocalDate hasta, String agrupacion) {
        return analitica.tendencia(businessId, rango(desde, hasta), unidadSql(agrupacion), negocio.timezone());
    }

    public List<ProductSales> ventasPorProducto(Long businessId, LocalDate desde, LocalDate hasta, int limite) {
        return analitica.ventasPorProducto(businessId, rango(desde, hasta), Math.min(Math.max(limite, 1), 200), true);
    }

    public List<CategorySales> ventasPorCategoria(Long businessId, LocalDate desde, LocalDate hasta) {
        return analitica.ventasPorCategoria(businessId, rango(desde, hasta));
    }

    public List<PaymentMethodSales> metodosDePago(Long businessId, LocalDate desde, LocalDate hasta) {
        return analitica.ventasPorMetodoDePago(businessId, rango(desde, hasta));
    }

    public List<ExpenseByCategory> gastosPorCategoria(Long businessId, LocalDate desde, LocalDate hasta) {
        return analitica.gastosPorCategoria(businessId, rango(desde, hasta));
    }

    public List<LowPerformer> bajoRendimiento(Long businessId, LocalDate desde, LocalDate hasta, int limite) {
        return analitica.bajoRendimiento(businessId, rango(desde, hasta), Math.min(Math.max(limite, 1), 100));
    }

    public byte[] exportarVentasPorProducto(Long businessId, LocalDate desde, LocalDate hasta) {
        List<List<Object>> filas = ventasPorProducto(businessId, desde, hasta, 200).stream()
                .map(p -> List.<Object>of(p.name(), p.units(), p.revenue(), p.estimatedMargin()))
                .toList();
        return CsvWriter.generar(List.of("Producto", "Unidades vendidas", "Ventas", "Margen bruto estimado"), filas);
    }

    public byte[] exportarTendencia(Long businessId, LocalDate desde, LocalDate hasta, String agrupacion) {
        List<List<Object>> filas = tendenciaDeVentas(businessId, desde, hasta, agrupacion).stream()
                .map(p -> List.<Object>of(p.period(), p.transactions(), p.total()))
                .toList();
        return CsvWriter.generar(List.of("Periodo", "Transacciones", "Ventas"), filas);
    }

    private DateRange rango(LocalDate desde, LocalDate hasta) {
        return DateRange.of(desde, hasta, negocio.timezone());
    }

    /** Traduce el parámetro público a una unidad SQL de una lista cerrada. */
    private String unidadSql(String agrupacion) {
        return switch (agrupacion == null ? "day" : agrupacion.toLowerCase()) {
            case "day" -> "day";
            case "week" -> "week";
            case "month" -> "month";
            default -> throw new BusinessRuleException("La agrupación debe ser day, week o month");
        };
    }
}
