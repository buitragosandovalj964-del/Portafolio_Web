package com.pulso.product.controller;

import com.pulso.common.response.PageResponse;
import com.pulso.common.security.CurrentUser;
import com.pulso.product.dto.ProductRequest;
import com.pulso.product.dto.ProductResponse;
import com.pulso.product.service.ProductService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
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

@Tag(name = "Productos")
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService servicio;

    public ProductController(ProductService servicio) {
        this.servicio = servicio;
    }

    /** Lectura disponible para todos los roles (el cajero necesita buscar productos en el POS). */
    @GetMapping
    public PageResponse<ProductResponse> buscar(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "false") boolean lowStock,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        return servicio.buscar(CurrentUser.get().businessId(), search, categoryId, active, lowStock,
                Math.max(page, 0), Math.max(size, 1), sortBy, "desc".equalsIgnoreCase(direction));
    }

    @GetMapping("/low-stock")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public List<ProductResponse> stockBajo(@RequestParam(defaultValue = "20") int limit) {
        return servicio.stockBajo(CurrentUser.get().businessId(), Math.max(limit, 1));
    }

    @GetMapping("/{id}")
    public ProductResponse obtener(@PathVariable Long id) {
        return servicio.obtener(CurrentUser.get().businessId(), id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse crear(@Valid @RequestBody ProductRequest solicitud) {
        return servicio.crear(CurrentUser.get(), solicitud);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ProductResponse actualizar(@PathVariable Long id, @Valid @RequestBody ProductRequest solicitud) {
        return servicio.actualizar(CurrentUser.get().businessId(), id, solicitud);
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ProductResponse activar(@PathVariable Long id) {
        return servicio.cambiarEstado(CurrentUser.get().businessId(), id, true);
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ProductResponse desactivar(@PathVariable Long id) {
        return servicio.cambiarEstado(CurrentUser.get().businessId(), id, false);
    }
}
