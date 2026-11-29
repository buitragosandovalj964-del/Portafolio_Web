package com.pulso.inventory.controller;

import com.pulso.common.response.PageResponse;
import com.pulso.common.security.CurrentUser;
import com.pulso.common.time.DateRange;
import com.pulso.config.AppProperties;
import com.pulso.inventory.dto.MovementRequest;
import com.pulso.inventory.dto.MovementResponse;
import com.pulso.inventory.entity.MovementType;
import com.pulso.inventory.service.InventoryService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Inventario")
@RestController
@RequestMapping("/api/v1/inventory/movements")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class InventoryController {

    private final InventoryService servicio;
    private final AppProperties.Negocio negocio;

    public InventoryController(InventoryService servicio, AppProperties.Negocio negocio) {
        this.servicio = servicio;
        this.negocio = negocio;
    }

    @GetMapping
    public PageResponse<MovementResponse> listar(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) Long supplierId,
            @RequestParam(required = false) MovementType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return servicio.listar(CurrentUser.get().businessId(), productId, supplierId, type,
                DateRange.inicioOpcional(from, negocio.timezone()), DateRange.finOpcional(to, negocio.timezone()),
                Math.max(page, 0), Math.max(size, 1));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MovementResponse registrar(@Valid @RequestBody MovementRequest solicitud) {
        return servicio.registrarManual(CurrentUser.get(), solicitud);
    }
}
