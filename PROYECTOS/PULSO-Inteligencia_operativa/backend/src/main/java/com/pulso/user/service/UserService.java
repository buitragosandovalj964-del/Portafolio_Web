package com.pulso.user.service;

import com.pulso.common.audit.AuditService;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.exception.ConflictException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.user.dto.ChangePasswordRequest;
import com.pulso.user.dto.CreateUserRequest;
import com.pulso.user.dto.ResetPasswordRequest;
import com.pulso.user.dto.UpdateProfileRequest;
import com.pulso.user.dto.UpdateUserRequest;
import com.pulso.user.dto.UserResponse;
import com.pulso.user.entity.User;
import com.pulso.user.repository.UserRepository;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository repositorio;
    private final PasswordEncoder codificador;
    private final AuditService auditoria;

    public UserService(UserRepository repositorio, PasswordEncoder codificador, AuditService auditoria) {
        this.repositorio = repositorio;
        this.codificador = codificador;
        this.auditoria = auditoria;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listar(AuthenticatedUser actor) {
        return repositorio.findByBusinessIdOrderByFullNameAsc(actor.businessId()).stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse crear(AuthenticatedUser actor, CreateUserRequest solicitud) {
        if (repositorio.existsByEmailIgnoreCase(solicitud.email().trim())) {
            throw new ConflictException("Ya existe un usuario con ese correo");
        }
        User usuario = new User();
        usuario.setBusinessId(actor.businessId());
        usuario.setFullName(solicitud.fullName().trim());
        usuario.setEmail(solicitud.email().trim().toLowerCase());
        usuario.setPasswordHash(codificador.encode(solicitud.password()));
        usuario.setRole(solicitud.role());
        repositorio.save(usuario);
        auditoria.registrar(actor, "USER_CREATED", "User", usuario.getId(), "Rol " + usuario.getRole());
        return UserResponse.from(usuario);
    }

    @Transactional
    public UserResponse actualizar(AuthenticatedUser actor, Long usuarioId, UpdateUserRequest solicitud) {
        User usuario = buscarDelNegocio(actor, usuarioId);
        boolean esElMismo = usuario.getId().equals(actor.userId());
        // Evita que el único administrador se bloquee a sí mismo por error.
        if (esElMismo && (!solicitud.active() || solicitud.role() != usuario.getRole())) {
            throw new BusinessRuleException("No puedes desactivarte ni cambiar tu propio rol");
        }
        usuario.setFullName(solicitud.fullName().trim());
        usuario.setRole(solicitud.role());
        usuario.setActive(solicitud.active());
        auditoria.registrar(actor, "USER_UPDATED", "User", usuario.getId(),
                "Rol " + usuario.getRole() + ", activo=" + usuario.isActive());
        return UserResponse.from(usuario);
    }

    /** Sin correo transaccional en el MVP, el ADMIN restablece la contraseña de su equipo. */
    @Transactional
    public void restablecerContrasena(AuthenticatedUser actor, Long usuarioId, ResetPasswordRequest solicitud) {
        User usuario = buscarDelNegocio(actor, usuarioId);
        usuario.setPasswordHash(codificador.encode(solicitud.newPassword()));
        auditoria.registrar(actor, "PASSWORD_RESET", "User", usuario.getId(), null);
    }

    @Transactional
    public UserResponse actualizarPerfil(AuthenticatedUser actor, UpdateProfileRequest solicitud) {
        User usuario = buscarDelNegocio(actor, actor.userId());
        usuario.setFullName(solicitud.fullName().trim());
        return UserResponse.from(usuario);
    }

    @Transactional
    public void cambiarContrasena(AuthenticatedUser actor, ChangePasswordRequest solicitud) {
        User usuario = buscarDelNegocio(actor, actor.userId());
        if (!codificador.matches(solicitud.currentPassword(), usuario.getPasswordHash())) {
            throw new BusinessRuleException("La contraseña actual no es correcta");
        }
        usuario.setPasswordHash(codificador.encode(solicitud.newPassword()));
    }

    private User buscarDelNegocio(AuthenticatedUser actor, Long usuarioId) {
        return repositorio.findByIdAndBusinessId(usuarioId, actor.businessId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario"));
    }
}
