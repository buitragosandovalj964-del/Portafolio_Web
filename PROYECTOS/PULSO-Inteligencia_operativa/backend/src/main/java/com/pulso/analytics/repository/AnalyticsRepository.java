package com.pulso.analytics.repository;

import com.pulso.analytics.dto.AnalyticsDtos.CategorySales;
import com.pulso.analytics.dto.AnalyticsDtos.ExpenseByCategory;
import com.pulso.analytics.dto.AnalyticsDtos.LowPerformer;
import com.pulso.analytics.dto.AnalyticsDtos.PaymentMethodSales;
import com.pulso.analytics.dto.AnalyticsDtos.ProductSales;
import com.pulso.analytics.dto.AnalyticsDtos.TrendPoint;
import com.pulso.common.entity.PaymentMethod;
import com.pulso.common.time.DateRange;
import com.pulso.expense.entity.ExpenseCategory;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Set;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Consultas de lectura con agregaciones. Se usa SQL explícito (JdbcClient) porque son consultas
 * analíticas (SUM, GROUP BY, date_trunc) que en JPQL serían más difíciles de leer y de optimizar.
 *
 * SEGURIDAD: todas las consultas reciben el businessId y lo usan en el WHERE. Los valores del usuario
 * viajan SIEMPRE como parámetros enlazados (:nombre), nunca concatenados al SQL (previene SQL injection).
 */
@Repository
public class AnalyticsRepository {

    private static final Set<String> UNIDADES_PERMITIDAS = Set.of("day", "week", "month");

    private static final String FILTRO_VENTAS =
            " s.business_id = :businessId AND s.status = 'COMPLETED' AND s.created_at >= :inicio AND s.created_at < :fin ";

    private final JdbcClient jdbc;

    public AnalyticsRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public record VentasTotales(BigDecimal total, long transacciones, BigDecimal neto) {
    }

    public record ItemsTotales(long unidades, BigDecimal costo) {
    }

    public VentasTotales totalesDeVentas(Long businessId, DateRange rango) {
        return jdbc.sql("SELECT COALESCE(SUM(s.total), 0) AS total, COUNT(*) AS n, "
                        + "COALESCE(SUM(s.total - s.tax_amount), 0) AS neto FROM sale s WHERE" + FILTRO_VENTAS)
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .query((rs, i) -> new VentasTotales(rs.getBigDecimal("total"), rs.getLong("n"), rs.getBigDecimal("neto")))
                .single();
    }

    public ItemsTotales totalesDeItems(Long businessId, DateRange rango) {
        return jdbc.sql("SELECT COALESCE(SUM(si.quantity), 0) AS unidades, "
                        + "COALESCE(SUM(si.unit_cost * si.quantity), 0) AS costo "
                        + "FROM sale_item si JOIN sale s ON s.id = si.sale_id WHERE" + FILTRO_VENTAS)
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .query((rs, i) -> new ItemsTotales(rs.getLong("unidades"), rs.getBigDecimal("costo")))
                .single();
    }

    public BigDecimal totalGastos(Long businessId, DateRange rango) {
        return jdbc.sql("SELECT COALESCE(SUM(amount), 0) FROM expense "
                        + "WHERE business_id = :businessId AND expense_date BETWEEN :desde AND :hasta")
                .param("businessId", businessId).param("desde", rango.from()).param("hasta", rango.to())
                .query(BigDecimal.class).single();
    }

    /** Tendencia agrupada por día, semana o mes en la zona horaria del negocio. */
    public List<TrendPoint> tendencia(Long businessId, DateRange rango, String unidad, ZoneId zona) {
        if (!UNIDADES_PERMITIDAS.contains(unidad)) {
            throw new IllegalArgumentException("Unidad de agrupación inválida");
        }
        return jdbc.sql("SELECT date_trunc(CAST(:unidad AS text), s.created_at AT TIME ZONE :zona)::date AS periodo, "
                        + "SUM(s.total) AS total, COUNT(*) AS n FROM sale s WHERE" + FILTRO_VENTAS
                        + "GROUP BY 1 ORDER BY 1")
                .param("unidad", unidad).param("zona", zona.getId())
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .query((rs, i) -> new TrendPoint(rs.getDate("periodo").toLocalDate(),
                        rs.getBigDecimal("total"), rs.getLong("n")))
                .list();
    }

    public List<ProductSales> ventasPorProducto(Long businessId, DateRange rango, int limite, boolean ordenarPorIngresos) {
        String orden = ordenarPorIngresos ? "revenue DESC" : "units DESC, revenue DESC";
        return jdbc.sql("SELECT si.product_id, MAX(si.product_name) AS name, SUM(si.quantity) AS units, "
                        + "SUM(si.line_total) AS revenue, "
                        + "SUM(si.line_total - si.tax_amount - si.unit_cost * si.quantity) AS margin "
                        + "FROM sale_item si JOIN sale s ON s.id = si.sale_id WHERE" + FILTRO_VENTAS
                        + "GROUP BY si.product_id ORDER BY " + orden + " LIMIT :limite")
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .param("limite", limite)
                .query((rs, i) -> new ProductSales(rs.getLong("product_id"), rs.getString("name"),
                        rs.getLong("units"), rs.getBigDecimal("revenue"), rs.getBigDecimal("margin")))
                .list();
    }

    public List<CategorySales> ventasPorCategoria(Long businessId, DateRange rango) {
        return jdbc.sql("SELECT COALESCE(c.name, 'Sin categoría') AS category, SUM(si.quantity) AS units, "
                        + "SUM(si.line_total) AS revenue "
                        + "FROM sale_item si JOIN sale s ON s.id = si.sale_id "
                        + "JOIN product p ON p.id = si.product_id LEFT JOIN category c ON c.id = p.category_id "
                        + "WHERE" + FILTRO_VENTAS + "GROUP BY 1 ORDER BY revenue DESC")
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .query((rs, i) -> new CategorySales(rs.getString("category"), rs.getLong("units"),
                        rs.getBigDecimal("revenue")))
                .list();
    }

    public List<PaymentMethodSales> ventasPorMetodoDePago(Long businessId, DateRange rango) {
        return jdbc.sql("SELECT s.payment_method AS method, COUNT(*) AS n, SUM(s.total) AS total "
                        + "FROM sale s WHERE" + FILTRO_VENTAS + "GROUP BY 1 ORDER BY total DESC")
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .query((rs, i) -> new PaymentMethodSales(PaymentMethod.valueOf(rs.getString("method")),
                        rs.getLong("n"), rs.getBigDecimal("total")))
                .list();
    }

    public List<ExpenseByCategory> gastosPorCategoria(Long businessId, DateRange rango) {
        return jdbc.sql("SELECT category, SUM(amount) AS total FROM expense "
                        + "WHERE business_id = :businessId AND expense_date BETWEEN :desde AND :hasta "
                        + "GROUP BY category ORDER BY total DESC")
                .param("businessId", businessId).param("desde", rango.from()).param("hasta", rango.to())
                .query((rs, i) -> new ExpenseByCategory(ExpenseCategory.valueOf(rs.getString("category")),
                        rs.getBigDecimal("total")))
                .list();
    }

    /** Productos activos con menos unidades vendidas en el periodo (incluye los que no vendieron nada). */
    public List<LowPerformer> bajoRendimiento(Long businessId, DateRange rango, int limite) {
        return jdbc.sql("SELECT p.id, p.name, COALESCE(v.units, 0) AS units, p.stock FROM product p "
                        + "LEFT JOIN (SELECT si.product_id, SUM(si.quantity) AS units FROM sale_item si "
                        + "JOIN sale s ON s.id = si.sale_id WHERE" + FILTRO_VENTAS + "GROUP BY si.product_id) v "
                        + "ON v.product_id = p.id WHERE p.business_id = :businessId AND p.active = TRUE "
                        + "ORDER BY units ASC, p.stock DESC LIMIT :limite")
                .param("businessId", businessId).param("inicio", utc(rango, true)).param("fin", utc(rango, false))
                .param("limite", limite)
                .query((rs, i) -> new LowPerformer(rs.getLong("id"), rs.getString("name"),
                        rs.getLong("units"), rs.getInt("stock")))
                .list();
    }

    private OffsetDateTime utc(DateRange rango, boolean inicio) {
        return (inicio ? rango.start() : rango.endExclusive()).atOffset(ZoneOffset.UTC);
    }
}
