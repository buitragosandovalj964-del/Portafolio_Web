package com.pulso.business.controller;

import com.pulso.business.dto.BusinessResponse;
import com.pulso.business.dto.UpdateBusinessRequest;
import com.pulso.business.service.BusinessService;
import com.pulso.common.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Negocio")
@RestController
@RequestMapping("/api/v1/business")
public class BusinessController {

    private final BusinessService servicio;

    public BusinessController(BusinessService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public BusinessResponse obtener() {
        return servicio.obtener(CurrentUser.get());
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public BusinessResponse actualizar(@Valid @RequestBody UpdateBusinessRequest solicitud) {
        return servicio.actualizar(CurrentUser.get(), solicitud);
    }
}
