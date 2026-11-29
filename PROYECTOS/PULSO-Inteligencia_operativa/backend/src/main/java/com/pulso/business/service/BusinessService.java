package com.pulso.business.service;

import com.pulso.business.dto.BusinessResponse;
import com.pulso.business.dto.UpdateBusinessRequest;
import com.pulso.business.entity.Business;
import com.pulso.business.repository.BusinessRepository;
import com.pulso.common.audit.AuditService;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BusinessService {

    private final BusinessRepository repositorio;
    private final AuditService auditoria;

    public BusinessService(BusinessRepository repositorio, AuditService auditoria) {
        this.repositorio = repositorio;
        this.auditoria = auditoria;
    }

    @Transactional(readOnly = true)
    public BusinessResponse obtener(AuthenticatedUser actor) {
        return BusinessResponse.from(buscar(actor.businessId()));
    }

    @Transactional
    public BusinessResponse actualizar(AuthenticatedUser actor, UpdateBusinessRequest solicitud) {
        Business negocio = buscar(actor.businessId());
        negocio.setName(solicitud.name().trim());
        negocio.setTaxId(textoOpcional(solicitud.taxId()));
        negocio.setPhone(textoOpcional(solicitud.phone()));
        negocio.setAddress(textoOpcional(solicitud.address()));
        auditoria.registrar(actor, "BUSINESS_UPDATED", "Business", negocio.getId(), "Configuración actualizada");
        return BusinessResponse.from(negocio);
    }

    /** Siguiente consecutivo de venta. Debe llamarse dentro de la transacción de la venta. */
    @Transactional
    public long siguienteNumeroVenta(Long businessId) {
        Business negocio = repositorio.findByIdForUpdate(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Negocio"));
        negocio.setLastSaleNumber(negocio.getLastSaleNumber() + 1);
        return negocio.getLastSaleNumber();
    }

    private Business buscar(Long businessId) {
        return repositorio.findById(businessId).orElseThrow(() -> new ResourceNotFoundException("Negocio"));
    }

    private String textoOpcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
