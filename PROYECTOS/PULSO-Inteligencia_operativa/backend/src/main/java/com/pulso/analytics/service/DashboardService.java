package com.pulso.analytics.service;

import com.pulso.analytics.dto.AnalyticsDtos.DashboardResponse;
import com.pulso.analytics.dto.AnalyticsDtos.Summary;
import com.pulso.analytics.dto.AnalyticsDtos.TrendPoint;
import com.pulso.analytics.repository.AnalyticsRepository;
import com.pulso.common.time.DateRange;
import com.pulso.config.AppProperties;
import com.pulso.expense.service.ExpenseService;
import com.pulso.product.repository.ProductRepository;
import com.pulso.product.service.ProductService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final AnalyticsRepository analitica;
    private final ProductRepository productos;
    private final ProductService servicioProductos;
    private final ExpenseService servicioGastos;
    private final AppProperties.Negocio negocio;

    public DashboardService(AnalyticsRepository analitica, ProductRepository productos,
                            ProductService servicioProductos, ExpenseService servicioGastos,
                            AppProperties.Negocio negocio) {
        this.analitica = analitica;
        this.productos = productos;
        this.servicioProductos = servicioProductos;
        this.servicioGastos = servicioGastos;
        this.negocio = negocio;
    }

    @Transactional(readOnly = true)
    public DashboardResponse consultar(Long businessId, LocalDate desde, LocalDate hasta) {
        DateRange rango = DateRange.of(desde, hasta, negocio.timezone());

        // Periodo anterior de la misma duración, para mostrar "vs. periodo anterior".
        long dias = ChronoUnit.DAYS.between(desde, hasta) + 1;
        DateRange anterior = DateRange.of(desde.minusDays(dias), desde.minusDays(1), negocio.timezone());

        long stockBajo = productos.countLowStock(businessId);
        return new DashboardResponse(desde, hasta,
                resumen(businessId, rango, stockBajo),
                resumen(businessId, anterior, stockBajo),
                rellenarDiasVacios(analitica.tendencia(businessId, rango, "day", negocio.timezone()), desde, hasta),
                analitica.ventasPorProducto(businessId, rango, 5, false),
                analitica.ventasPorMetodoDePago(businessId, rango),
                servicioProductos.stockBajo(businessId, 8),
                servicioGastos.proximosVencimientos(businessId, 7, negocio.timezone()));
    }

    private Summary resumen(Long businessId, DateRange rango, long stockBajo) {
        AnalyticsRepository.VentasTotales ventas = analitica.totalesDeVentas(businessId, rango);
        AnalyticsRepository.ItemsTotales items = analitica.totalesDeItems(businessId, rango);
        BigDecimal ticketPromedio = ventas.transacciones() == 0 ? BigDecimal.ZERO
                : ventas.total().divide(BigDecimal.valueOf(ventas.transacciones()), 2, RoundingMode.HALF_UP);
        return new Summary(ventas.total(), ventas.transacciones(), ticketPromedio, items.unidades(),
                analitica.totalGastos(businessId, rango), ventas.neto().subtract(items.costo()), stockBajo);
    }

    /** La gráfica necesita un punto por día, incluso los días sin ventas (con valor 0). */
    private List<TrendPoint> rellenarDiasVacios(List<TrendPoint> puntos, LocalDate desde, LocalDate hasta) {
        Map<LocalDate, TrendPoint> porDia = puntos.stream()
                .collect(Collectors.toMap(TrendPoint::period, Function.identity()));
        List<TrendPoint> completo = new ArrayList<>();
        for (LocalDate dia = desde; !dia.isAfter(hasta); dia = dia.plusDays(1)) {
            completo.add(porDia.getOrDefault(dia, new TrendPoint(dia, BigDecimal.ZERO, 0)));
        }
        return completo;
    }
}
