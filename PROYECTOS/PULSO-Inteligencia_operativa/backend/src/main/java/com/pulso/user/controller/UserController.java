package com.pulso.user.controller;

import com.pulso.common.security.CurrentUser;
import com.pulso.user.dto.ChangePasswordRequest;
import com.pulso.user.dto.CreateUserRequest;
import com.pulso.user.dto.ResetPasswordRequest;
import com.pulso.user.dto.UpdateProfileRequest;
import com.pulso.user.dto.UpdateUserRequest;
import com.pulso.user.dto.UserResponse;
import com.pulso.user.service.UserService;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Usuarios")
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService servicio;

    public UserController(UserService servicio) {
        this.servicio = servicio;
    }

    // --- Perfil propio (cualquier rol) ---

    @PatchMapping("/me")
    public UserResponse actualizarPerfil(@Valid @RequestBody UpdateProfileRequest solicitud) {
        return servicio.actualizarPerfil(CurrentUser.get(), solicitud);
    }

    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cambiarContrasena(@Valid @RequestBody ChangePasswordRequest solicitud) {
        servicio.cambiarContrasena(CurrentUser.get(), solicitud);
    }

    // --- Gestión de usuarios (solo ADMIN) ---

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> listar() {
        return servicio.listar(CurrentUser.get());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse crear(@Valid @RequestBody CreateUserRequest solicitud) {
        return servicio.crear(CurrentUser.get(), solicitud);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse actualizar(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest solicitud) {
        return servicio.actualizar(CurrentUser.get(), id, solicitud);
    }

    @PutMapping("/{id}/password")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void restablecerContrasena(@PathVariable Long id, @Valid @RequestBody ResetPasswordRequest solicitud) {
        servicio.restablecerContrasena(CurrentUser.get(), id, solicitud);
    }
}
