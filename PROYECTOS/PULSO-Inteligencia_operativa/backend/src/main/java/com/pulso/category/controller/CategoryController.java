package com.pulso.category.controller;

import com.pulso.category.dto.CategoryRequest;
import com.pulso.category.dto.CategoryResponse;
import com.pulso.category.service.CategoryService;
import com.pulso.common.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Categorías")
@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService servicio;

    public CategoryController(CategoryService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<CategoryResponse> listar() {
        return servicio.listar(CurrentUser.get().businessId());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse crear(@Valid @RequestBody CategoryRequest solicitud) {
        return servicio.crear(CurrentUser.get().businessId(), solicitud);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public CategoryResponse actualizar(@PathVariable Long id, @Valid @RequestBody CategoryRequest solicitud) {
        return servicio.actualizar(CurrentUser.get().businessId(), id, solicitud);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(CurrentUser.get().businessId(), id);
    }
}
