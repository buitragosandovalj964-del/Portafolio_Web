package com.pulso.analytics.controller;

import com.pulso.analytics.dto.AnalyticsDtos.CategorySales;
import com.pulso.analytics.dto.AnalyticsDtos.ExpenseByCategory;
import com.pulso.analytics.dto.AnalyticsDtos.LowPerformer;
import com.pulso.analytics.dto.AnalyticsDtos.PaymentMethodSales;
import com.pulso.analytics.dto.AnalyticsDtos.ProductSales;
import com.pulso.analytics.dto.AnalyticsDtos.TrendPoint;
import com.pulso.analytics.service.ReportService;
import com.pulso.common.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Reportes")
@RestController
@RequestMapping("/api/v1/reports")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class ReportController {

    private static final MediaType CSV = new MediaType("text", "csv");

    private final ReportService servicio;

    public ReportController(ReportService servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/sales-trend")
    public List<TrendPoint> tendencia(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                      @RequestParam(defaultValue = "day") String groupBy) {
        return servicio.tendenciaDeVentas(CurrentUser.get().businessId(), from, to, groupBy);
    }

    @GetMapping("/sales-by-product")
    public List<ProductSales> porProducto(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                          @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                          @RequestParam(defaultValue = "20") int limit) {
        return servicio.ventasPorProducto(CurrentUser.get().businessId(), from, to, limit);
    }

    @GetMapping("/sales-by-category")
    public List<CategorySales> porCategoria(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return servicio.ventasPorCategoria(CurrentUser.get().businessId(), from, to);
    }

    @GetMapping("/payment-methods")
    public List<PaymentMethodSales> metodosDePago(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                                  @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return servicio.metodosDePago(CurrentUser.get().businessId(), from, to);
    }

    @GetMapping("/expenses-by-category")
    public List<ExpenseByCategory> gastosPorCategoria(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return servicio.gastosPorCategoria(CurrentUser.get().businessId(), from, to);
    }

    @GetMapping("/low-performers")
    public List<LowPerformer> bajoRendimiento(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                              @RequestParam(defaultValue = "10") int limit) {
        return servicio.bajoRendimiento(CurrentUser.get().businessId(), from, to, limit);
    }

    @GetMapping("/sales-by-product/export")
    public ResponseEntity<byte[]> exportarProductos(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return csv("ventas-por-producto.csv", servicio.exportarVentasPorProducto(CurrentUser.get().businessId(), from, to));
    }

    @GetMapping("/sales-trend/export")
    public ResponseEntity<byte[]> exportarTendencia(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                                    @RequestParam(defaultValue = "day") String groupBy) {
        return csv("ventas-por-periodo.csv", servicio.exportarTendencia(CurrentUser.get().businessId(), from, to, groupBy));
    }

    private ResponseEntity<byte[]> csv(String nombreArchivo, byte[] contenido) {
        return ResponseEntity.ok()
                .contentType(CSV)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(nombreArchivo).build().toString())
                .body(contenido);
    }
}
