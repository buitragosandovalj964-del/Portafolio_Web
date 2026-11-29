package com.pulso.customer.controller;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.common.response.PageResponse;
import com.pulso.common.security.CurrentUser;
import com.pulso.customer.dto.CustomerRequest;
import com.pulso.customer.dto.CustomerResponse;
import com.pulso.customer.service.CustomerService;
import com.pulso.sale.dto.SaleSummaryResponse;
import com.pulso.sale.service.SaleService;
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

@Tag(name = "Clientes")
@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private final CustomerService servicio;
    private final SaleService servicioVentas;

    public CustomerController(CustomerService servicio, SaleService servicioVentas) {
        this.servicio = servicio;
        this.servicioVentas = servicioVentas;
    }

    /** Lectura para todos los roles: el cajero elige cliente al vender. */
    @GetMapping
    public PageResponse<CustomerResponse> buscar(@RequestParam(required = false) String search,
                                                 @RequestParam(required = false) Boolean active,
                                                 @RequestParam(defaultValue = "0") int page,
                                                 @RequestParam(defaultValue = "20") int size) {
        return servicio.buscar(CurrentUser.get().businessId(), search, active, Math.max(page, 0), Math.max(size, 1));
    }

    @GetMapping("/{id}")
    public CustomerResponse obtener(@PathVariable Long id) {
        return servicio.obtener(CurrentUser.get().businessId(), id);
    }

    @GetMapping("/{id}/sales")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public PageResponse<SaleSummaryResponse> historial(@PathVariable Long id,
                                                       @RequestParam(defaultValue = "0") int page,
                                                       @RequestParam(defaultValue = "20") int size) {
        servicio.obtener(CurrentUser.get().businessId(), id); // valida que el cliente sea de este negocio
        return servicioVentas.listar(CurrentUser.get(), null, null, null, (PaymentMethod) null, id, null,
                Math.max(page, 0), Math.max(size, 1));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerResponse crear(@Valid @RequestBody CustomerRequest solicitud) {
        return servicio.crear(CurrentUser.get().businessId(), solicitud);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public CustomerResponse actualizar(@PathVariable Long id, @Valid @RequestBody CustomerRequest solicitud) {
        return servicio.actualizar(CurrentUser.get().businessId(), id, solicitud);
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public CustomerResponse activar(@PathVariable Long id) {
        return servicio.cambiarEstado(CurrentUser.get().businessId(), id, true);
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public CustomerResponse desactivar(@PathVariable Long id) {
        return servicio.cambiarEstado(CurrentUser.get().businessId(), id, false);
    }
}
