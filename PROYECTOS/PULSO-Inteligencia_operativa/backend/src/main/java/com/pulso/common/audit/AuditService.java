package com.pulso.common.audit;

import com.pulso.common.security.AuthenticatedUser;
import org.springframework.stereotype.Service;

/** Registra acciones críticas (anulaciones, ajustes, cambios de usuarios) para trazabilidad. */
@Service
public class AuditService {

    private final AuditLogRepository repositorio;

    AuditService(AuditLogRepository repositorio) {
        this.repositorio = repositorio;
    }

    public void registrar(AuthenticatedUser actor, String accion, String entidad, Long entidadId, String detalle) {
        repositorio.save(new AuditLog(actor.businessId(), actor.userId(), accion, entidad, entidadId, detalle));
    }
}
