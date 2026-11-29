package com.pulso.supplier.service;

import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.response.PageResponse;
import com.pulso.supplier.dto.SupplierRequest;
import com.pulso.supplier.dto.SupplierResponse;
import com.pulso.supplier.entity.Supplier;
import com.pulso.supplier.repository.SupplierRepository;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SupplierService {

    private final SupplierRepository repositorio;

    public SupplierService(SupplierRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Transactional(readOnly = true)
    public PageResponse<SupplierResponse> buscar(Long businessId, String texto, Boolean activo, int pagina, int tamano) {
        Specification<Supplier> filtro = (raiz, consulta, constructor) -> {
            List<Predicate> condiciones = new ArrayList<>();
            condiciones.add(constructor.equal(raiz.get("businessId"), businessId));
            if (texto != null && !texto.isBlank()) {
                String patron = "%" + texto.trim().toLowerCase() + "%";
                condiciones.add(constructor.or(
                        constructor.like(constructor.lower(raiz.get("name")), patron),
                        constructor.like(constructor.lower(raiz.get("contactName")), patron),
                        constructor.like(constructor.lower(raiz.get("taxId")), patron)));
            }
            if (activo != null) {
                condiciones.add(constructor.equal(raiz.get("active"), activo));
            }
            return constructor.and(condiciones.toArray(Predicate[]::new));
        };
        return PageResponse.from(repositorio.findAll(filtro,
                PageRequest.of(pagina, Math.min(tamano, 100), Sort.by("name"))), SupplierResponse::from);
    }

    @Transactional(readOnly = true)
    public SupplierResponse obtener(Long businessId, Long id) {
        return SupplierResponse.from(buscarDelNegocio(businessId, id));
    }

    @Transactional
    public SupplierResponse crear(Long businessId, SupplierRequest solicitud) {
        Supplier proveedor = new Supplier();
        proveedor.setBusinessId(businessId);
        aplicar(proveedor, solicitud);
        return SupplierResponse.from(repositorio.save(proveedor));
    }

    @Transactional
    public SupplierResponse actualizar(Long businessId, Long id, SupplierRequest solicitud) {
        Supplier proveedor = buscarDelNegocio(businessId, id);
        aplicar(proveedor, solicitud);
        return SupplierResponse.from(proveedor);
    }

    @Transactional
    public SupplierResponse cambiarEstado(Long businessId, Long id, boolean activo) {
        Supplier proveedor = buscarDelNegocio(businessId, id);
        proveedor.setActive(activo);
        return SupplierResponse.from(proveedor);
    }

    private Supplier buscarDelNegocio(Long businessId, Long id) {
        return repositorio.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor"));
    }

    private void aplicar(Supplier proveedor, SupplierRequest solicitud) {
        proveedor.setName(solicitud.name().trim());
        proveedor.setTaxId(opcional(solicitud.taxId()));
        proveedor.setContactName(opcional(solicitud.contactName()));
        proveedor.setPhone(opcional(solicitud.phone()));
        proveedor.setEmail(opcional(solicitud.email()));
        proveedor.setAddress(opcional(solicitud.address()));
    }

    private String opcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
