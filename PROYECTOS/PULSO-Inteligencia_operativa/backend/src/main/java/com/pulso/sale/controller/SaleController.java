package com.pulso.sale.controller;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.common.response.PageResponse;
import com.pulso.common.security.CurrentUser;
import com.pulso.common.time.DateRange;
import com.pulso.config.AppProperties;
import com.pulso.sale.dto.CancelSaleRequest;
import com.pulso.sale.dto.CreateSaleRequest;
import com.pulso.sale.dto.SaleResponse;
import com.pulso.sale.dto.SaleSummaryResponse;
import com.pulso.sale.entity.SaleStatus;
import com.pulso.sale.service.SaleService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Ventas")
@RestController
@RequestMapping("/api/v1/sales")
public class SaleController {

    private final SaleService servicio;
    private final AppProperties.Negocio negocio;

    public SaleController(SaleService servicio, AppProperties.Negocio negocio) {
        this.servicio = servicio;
        this.negocio = negocio;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleResponse crear(@Valid @RequestBody CreateSaleRequest solicitud) {
        return servicio.crear(CurrentUser.get(), solicitud);
    }

    @GetMapping
    public PageResponse<SaleSummaryResponse> listar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) SaleStatus status,
            @RequestParam(required = false) PaymentMethod paymentMethod,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return servicio.listar(CurrentUser.get(),
                DateRange.inicioOpcional(from, negocio.timezone()), DateRange.finOpcional(to, negocio.timezone()),
                status, paymentMethod, customerId, userId, Math.max(page, 0), Math.max(size, 1));
    }

    @GetMapping("/{id}")
    public SaleResponse obtener(@PathVariable Long id) {
        return servicio.obtener(CurrentUser.get(), id);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public SaleResponse anular(@PathVariable Long id, @Valid @RequestBody CancelSaleRequest solicitud) {
        return servicio.anular(CurrentUser.get(), id, solicitud.reason());
    }
}
