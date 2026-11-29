package com.pulso.expense.controller;

import com.pulso.common.response.PageResponse;
import com.pulso.common.security.CurrentUser;
import com.pulso.config.AppProperties;
import com.pulso.expense.dto.ExpenseRequest;
import com.pulso.expense.dto.ExpenseResponse;
import com.pulso.expense.entity.ExpenseCategory;
import com.pulso.expense.entity.ExpenseStatus;
import com.pulso.expense.service.ExpenseService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Gastos")
@RestController
@RequestMapping("/api/v1/expenses")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class ExpenseController {

    private final ExpenseService servicio;
    private final AppProperties.Negocio negocio;

    public ExpenseController(ExpenseService servicio, AppProperties.Negocio negocio) {
        this.servicio = servicio;
        this.negocio = negocio;
    }

    @GetMapping
    public PageResponse<ExpenseResponse> buscar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) ExpenseCategory category,
            @RequestParam(required = false) ExpenseStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return servicio.buscar(CurrentUser.get().businessId(), from, to, category, status,
                Math.max(page, 0), Math.max(size, 1));
    }

    @GetMapping("/upcoming")
    public List<ExpenseResponse> proximos(@RequestParam(defaultValue = "7") int days) {
        return servicio.proximosVencimientos(CurrentUser.get().businessId(), Math.min(Math.max(days, 0), 90),
                negocio.timezone());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExpenseResponse crear(@Valid @RequestBody ExpenseRequest solicitud) {
        return servicio.crear(CurrentUser.get(), solicitud);
    }

    @PutMapping("/{id}")
    public ExpenseResponse actualizar(@PathVariable Long id, @Valid @RequestBody ExpenseRequest solicitud) {
        return servicio.actualizar(CurrentUser.get(), id, solicitud);
    }

    @PostMapping("/{id}/pay")
    public ExpenseResponse marcarPagado(@PathVariable Long id) {
        return servicio.marcarPagado(CurrentUser.get(), id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(CurrentUser.get(), id);
    }
}
