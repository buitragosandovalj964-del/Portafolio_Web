package com.pulso.assistant.service;

import com.pulso.analytics.dto.AnalyticsDtos.CategorySales;
import com.pulso.analytics.dto.AnalyticsDtos.ProductSales;
import com.pulso.analytics.dto.AnalyticsDtos.TrendPoint;
import com.pulso.analytics.repository.AnalyticsRepository;
import com.pulso.assistant.dto.AssistantDtos.AskResponse;
import com.pulso.assistant.dto.AssistantDtos.Table;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.common.time.DateRange;
import com.pulso.config.AppProperties;
import com.pulso.expense.entity.Expense;
import com.pulso.expense.repository.ExpenseRepository;
import com.pulso.product.entity.Product;
import com.pulso.product.repository.ProductRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * PULSO AI. Flujo: pregunta -> clasificador de intención -> HERRAMIENTA de consulta -> respuesta.
 *
 * Seguridad por diseño:
 *  - No existe SQL generado a partir del texto del usuario: cada herramienta es un método fijo.
 *  - Todas las herramientas reciben el businessId del token (nunca de la pregunta): no hay acceso a otros negocios.
 *  - Todo es de solo lectura y con límites (máximo 10 filas).
 *  - Hay límite de consumo por usuario (AssistantRateLimiter).
 */
@Service
@Transactional(readOnly = true)
public class AssistantService {

    private static final int FILAS_MAXIMAS = 10;

    private final IntentClassifier clasificador;
    private final AssistantRateLimiter limitador;
    private final AnalyticsRepository analitica;
    private final ProductRepository productos;
    private final ExpenseRepository gastos;
    private final AppProperties.Negocio negocio;
    private final Clock reloj;
    private final NumberFormat moneda;

    public AssistantService(IntentClassifier clasificador, AssistantRateLimiter limitador, AnalyticsRepository analitica,
                            ProductRepository productos, ExpenseRepository gastos, AppProperties.Negocio negocio, Clock reloj) {
        this.clasificador = clasificador;
        this.limitador = limitador;
        this.analitica = analitica;
        this.productos = productos;
        this.gastos = gastos;
        this.negocio = negocio;
        this.reloj = reloj;
        this.moneda = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("es-CO"));
        this.moneda.setMaximumFractionDigits(0);
    }

    public AskResponse preguntar(AuthenticatedUser actor, String pregunta) {
        limitador.registrarConsulta(actor.userId());
        Long businessId = actor.businessId();
        LocalDate hoy = LocalDate.now(reloj.withZone(negocio.timezone()));

        return switch (clasificador.clasificar(pregunta)) {
            case SALES_TODAY -> ventasDelPeriodo(businessId, hoy, hoy, "hoy");
            case SALES_MONTH -> ventasDelPeriodo(businessId, hoy.withDayOfMonth(1), hoy, "en lo que va del mes");
            case SALES_LAST_7_DAYS -> ventasUltimosSieteDias(businessId, hoy);
            case TOP_PRODUCTS -> masVendidos(businessId, hoy, pregunta);
            case TOP_CATEGORY -> categoriaMasVendida(businessId, hoy, pregunta);
            case LOW_STOCK_THRESHOLD -> stockMenorA(businessId, clasificador.extraerNumero(pregunta).orElse(5));
            case LOW_STOCK_MINIMUM -> stockBajoMinimo(businessId);
            case TOP_EXPENSES -> gastosMasAltos(businessId, hoy);
            case RESTOCK -> sugerirReabastecimiento(businessId, hoy);
            case UNKNOWN -> AskResponse.solo("""
                    Todavía no entiendo esa pregunta. Puedo ayudarte con:
                    • Ventas de hoy, de la semana o del mes
                    • Productos o categorías más vendidos
                    • Productos con poco stock o que debes reabastecer
                    • Tus gastos más altos
                    Prueba con alguna de las sugerencias.""");
        };
    }

    // ---------------------------------------------------------------- herramientas (solo lectura)

    private AskResponse ventasDelPeriodo(Long businessId, LocalDate desde, LocalDate hasta, String descripcion) {
        DateRange rango = DateRange.of(desde, hasta, negocio.timezone());
        AnalyticsRepository.VentasTotales ventas = analitica.totalesDeVentas(businessId, rango);
        if (ventas.transacciones() == 0) {
            return AskResponse.solo("Aún no hay ventas registradas " + descripcion + ".");
        }
        BigDecimal ticket = ventas.total().divide(BigDecimal.valueOf(ventas.transacciones()), 0, RoundingMode.HALF_UP);
        return AskResponse.solo("Vendiste " + moneda.format(ventas.total()) + " " + descripcion + " en "
                + ventas.transacciones() + " transacciones (ticket promedio " + moneda.format(ticket) + ").");
    }

    private AskResponse ventasUltimosSieteDias(Long businessId, LocalDate hoy) {
        DateRange actual = DateRange.of(hoy.minusDays(6), hoy, negocio.timezone());
        DateRange anterior = DateRange.of(hoy.minusDays(13), hoy.minusDays(7), negocio.timezone());
        AnalyticsRepository.VentasTotales ahora = analitica.totalesDeVentas(businessId, actual);
        AnalyticsRepository.VentasTotales antes = analitica.totalesDeVentas(businessId, anterior);

        String comparacion;
        if (antes.total().signum() == 0) {
            comparacion = "No hay ventas en la semana anterior para comparar.";
        } else {
            BigDecimal variacion = ahora.total().subtract(antes.total()).multiply(BigDecimal.valueOf(100))
                    .divide(antes.total(), 1, RoundingMode.HALF_UP);
            comparacion = (variacion.signum() >= 0 ? "Subieron " : "Bajaron ") + variacion.abs() + "% frente a los 7 días anteriores ("
                    + moneda.format(antes.total()) + ").";
        }
        Map<LocalDate, TrendPoint> porDia = analitica.tendencia(businessId, actual, "day", negocio.timezone()).stream()
                .collect(Collectors.toMap(TrendPoint::period, Function.identity()));
        List<List<String>> filas = hoy.minusDays(6).datesUntil(hoy.plusDays(1)).map(dia -> {
            TrendPoint punto = porDia.get(dia);
            return List.of(dia.toString(), punto == null ? "0" : String.valueOf(punto.transactions()),
                    moneda.format(punto == null ? BigDecimal.ZERO : punto.total()));
        }).toList();
        return new AskResponse("En los últimos 7 días vendiste " + moneda.format(ahora.total()) + " en " + ahora.transacciones()
                + " transacciones. " + comparacion, new Table(List.of("Día", "Ventas", "Total"), filas));
    }

    private AskResponse masVendidos(Long businessId, LocalDate hoy, String pregunta) {
        LocalDate desde = desdeSegunPeriodo(hoy, pregunta);
        List<ProductSales> top = analitica.ventasPorProducto(businessId, DateRange.of(desde, hoy, negocio.timezone()), 5, false);
        if (top.isEmpty()) {
            return AskResponse.solo("No hay ventas en ese periodo para calcular los más vendidos.");
        }
        List<List<String>> filas = top.stream().map(p -> List.of(p.name(), String.valueOf(p.units()), moneda.format(p.revenue()))).toList();
        return new AskResponse("Tus productos más vendidos desde el " + desde + ":", new Table(List.of("Producto", "Unidades", "Ventas"), filas));
    }

    private AskResponse categoriaMasVendida(Long businessId, LocalDate hoy, String pregunta) {
        LocalDate desde = desdeSegunPeriodo(hoy, pregunta);
        List<CategorySales> categorias = analitica.ventasPorCategoria(businessId, DateRange.of(desde, hoy, negocio.timezone()));
        if (categorias.isEmpty()) {
            return AskResponse.solo("No hay ventas en ese periodo para calcular categorías.");
        }
        CategorySales lider = categorias.get(0);
        List<List<String>> filas = categorias.stream().limit(FILAS_MAXIMAS)
                .map(c -> List.of(c.category(), String.valueOf(c.units()), moneda.format(c.revenue()))).toList();
        return new AskResponse("Tu categoría más vendida desde el " + desde + " es «" + lider.category() + "» con "
                + moneda.format(lider.revenue()) + ".", new Table(List.of("Categoría", "Unidades", "Ventas"), filas));
    }

    private AskResponse stockMenorA(Long businessId, int umbral) {
        List<Product> lista = productos.findByBusinessIdAndActiveTrueAndStockLessThanOrderByStockAscNameAsc(
                businessId, umbral, PageRequest.of(0, FILAS_MAXIMAS));
        if (lista.isEmpty()) {
            return AskResponse.solo("Ningún producto activo tiene menos de " + umbral + " unidades. ¡Buen inventario!");
        }
        return new AskResponse("Estos productos tienen menos de " + umbral + " unidades:", tablaDeStock(lista));
    }

    private AskResponse stockBajoMinimo(Long businessId) {
        List<Product> lista = productos.findLowStock(businessId, PageRequest.of(0, FILAS_MAXIMAS));
        if (lista.isEmpty()) {
            return AskResponse.solo("Ningún producto está por debajo de su stock mínimo.");
        }
        return new AskResponse("Estos productos están en o por debajo de su stock mínimo:", tablaDeStock(lista));
    }

    private AskResponse gastosMasAltos(Long businessId, LocalDate hoy) {
        LocalDate desde = hoy.withDayOfMonth(1);
        List<Expense> lista = gastos.findTop5ByBusinessIdAndExpenseDateBetweenOrderByAmountDesc(businessId, desde, hoy);
        if (lista.isEmpty()) {
            return AskResponse.solo("No has registrado gastos este mes.");
        }
        List<List<String>> filas = lista.stream()
                .map(g -> List.of(g.getDescription(), g.getExpenseDate().toString(), moneda.format(g.getAmount()))).toList();
        return new AskResponse("Tus gastos más altos de este mes:", new Table(List.of("Gasto", "Fecha", "Valor"), filas));
    }

    /**
     * Prioriza qué reponer: productos en o bajo el mínimo, ordenados por "días de cobertura"
     * (cuántos días te alcanza el stock al ritmo de venta de los últimos 30 días).
     */
    private AskResponse sugerirReabastecimiento(Long businessId, LocalDate hoy) {
        List<Product> candidatos = productos.findLowStock(businessId, PageRequest.of(0, 30));
        if (candidatos.isEmpty()) {
            return AskResponse.solo("Por ahora ningún producto necesita reabastecimiento urgente.");
        }
        Map<Long, Long> vendidas30Dias = analitica.ventasPorProducto(businessId,
                        DateRange.of(hoy.minusDays(29), hoy, negocio.timezone()), 200, false).stream()
                .collect(Collectors.toMap(ProductSales::productId, ProductSales::units));

        record Sugerencia(Product producto, Double diasDeCobertura, long vendidas) {
        }
        List<Sugerencia> ordenadas = candidatos.stream().map(p -> {
            long vendidas = vendidas30Dias.getOrDefault(p.getId(), 0L);
            Double cobertura = vendidas == 0 ? null : p.getStock() / (vendidas / 30.0);
            return new Sugerencia(p, cobertura, vendidas);
        }).sorted(Comparator.comparing(Sugerencia::diasDeCobertura, Comparator.nullsLast(Comparator.naturalOrder())))
                .limit(FILAS_MAXIMAS).toList();

        List<List<String>> filas = ordenadas.stream().map(s -> List.of(
                s.producto().getName(), String.valueOf(s.producto().getStock()), String.valueOf(s.vendidas()),
                s.diasDeCobertura() == null ? "Sin ventas" : String.format(Locale.forLanguageTag("es-CO"), "%.1f días", s.diasDeCobertura()))).toList();
        return new AskResponse("Te recomiendo revisar estos productos, ordenados por urgencia (días que te alcanza el stock "
                + "al ritmo de venta de los últimos 30 días):", new Table(List.of("Producto", "Stock", "Vendidas (30 d)", "Cobertura"), filas));
    }

    // ---------------------------------------------------------------- utilidades

    private LocalDate desdeSegunPeriodo(LocalDate hoy, String pregunta) {
        return switch (clasificador.periodo(pregunta)) {
            case HOY -> hoy;
            case SEMANA -> hoy.minusDays(6);
            case MES -> hoy.withDayOfMonth(1);
            case TREINTA_DIAS -> hoy.minusDays(29);
        };
    }

    private Table tablaDeStock(List<Product> lista) {
        return new Table(List.of("Producto", "Stock", "Mínimo"), lista.stream()
                .map(p -> List.of(p.getName(), String.valueOf(p.getStock()), String.valueOf(p.getMinStock()))).toList());
    }
}
