package com.pulso.supplier.controller;

import com.pulso.common.response.PageResponse;
import com.pulso.common.security.CurrentUser;
import com.pulso.inventory.dto.MovementResponse;
import com.pulso.inventory.entity.MovementType;
import com.pulso.inventory.service.InventoryService;
import com.pulso.supplier.dto.SupplierRequest;
import com.pulso.supplier.dto.SupplierResponse;
import com.pulso.supplier.service.SupplierService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Proveedores")
@RestController
@RequestMapping("/api/v1/suppliers")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class SupplierController {

    private final SupplierService servicio;
    private final InventoryService inventario;

    public SupplierController(SupplierService servicio, InventoryService inventario) {
        this.servicio = servicio;
        this.inventario = inventario;
    }

    @GetMapping
    public PageResponse<SupplierResponse> buscar(@RequestParam(required = false) String search,
                                                 @RequestParam(required = false) Boolean active,
                                                 @RequestParam(defaultValue = "0") int page,
                                                 @RequestParam(defaultValue = "20") int size) {
        return servicio.buscar(CurrentUser.get().businessId(), search, active, Math.max(page, 0), Math.max(size, 1));
    }

    @GetMapping("/{id}")
    public SupplierResponse obtener(@PathVariable Long id) {
        return servicio.obtener(CurrentUser.get().businessId(), id);
    }

    /** Historial de abastecimiento: las entradas de inventario asociadas a este proveedor. */
    @GetMapping("/{id}/supplies")
    public PageResponse<MovementResponse> abastecimientos(@PathVariable Long id,
                                                          @RequestParam(defaultValue = "0") int page,
                                                          @RequestParam(defaultValue = "20") int size) {
        Long businessId = CurrentUser.get().businessId();
        servicio.obtener(businessId, id); // valida que el proveedor sea de este negocio
        return inventario.listar(businessId, null, id, MovementType.ENTRY, null, null, Math.max(page, 0), Math.max(size, 1));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SupplierResponse crear(@Valid @RequestBody SupplierRequest solicitud) {
        return servicio.crear(CurrentUser.get().businessId(), solicitud);
    }

    @PutMapping("/{id}")
    public SupplierResponse actualizar(@PathVariable Long id, @Valid @RequestBody SupplierRequest solicitud) {
        return servicio.actualizar(CurrentUser.get().businessId(), id, solicitud);
    }

    @PatchMapping("/{id}/activate")
    public SupplierResponse activar(@PathVariable Long id) {
        return servicio.cambiarEstado(CurrentUser.get().businessId(), id, true);
    }

    @PatchMapping("/{id}/deactivate")
    public SupplierResponse desactivar(@PathVariable Long id) {
        return servicio.cambiarEstado(CurrentUser.get().businessId(), id, false);
    }
}
