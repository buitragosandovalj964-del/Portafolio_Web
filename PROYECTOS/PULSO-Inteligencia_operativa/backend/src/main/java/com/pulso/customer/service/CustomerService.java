package com.pulso.customer.service;

import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.response.PageResponse;
import com.pulso.customer.dto.CustomerRequest;
import com.pulso.customer.dto.CustomerResponse;
import com.pulso.customer.entity.Customer;
import com.pulso.customer.repository.CustomerRepository;
import com.pulso.sale.repository.SaleRepository;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerService {

    private final CustomerRepository repositorio;
    private final SaleRepository ventas;

    public CustomerService(CustomerRepository repositorio, SaleRepository ventas) {
        this.repositorio = repositorio;
        this.ventas = ventas;
    }

    @Transactional(readOnly = true)
    public PageResponse<CustomerResponse> buscar(Long businessId, String texto, Boolean activo, int pagina, int tamano) {
        Specification<Customer> filtro = (raiz, consulta, constructor) -> {
            List<Predicate> condiciones = new ArrayList<>();
            condiciones.add(constructor.equal(raiz.get("businessId"), businessId));
            if (texto != null && !texto.isBlank()) {
                String patron = "%" + texto.trim().toLowerCase() + "%";
                condiciones.add(constructor.or(
                        constructor.like(constructor.lower(raiz.get("name")), patron),
                        constructor.like(constructor.lower(raiz.get("phone")), patron),
                        constructor.like(constructor.lower(raiz.get("document")), patron)));
            }
            if (activo != null) {
                condiciones.add(constructor.equal(raiz.get("active"), activo));
            }
            return constructor.and(condiciones.toArray(Predicate[]::new));
        };
        Page<Customer> resultado = repositorio.findAll(filtro,
                PageRequest.of(pagina, Math.min(tamano, 100), Sort.by("name")));

        // Estadísticas de compra de toda la página en UNA sola consulta.
        List<Long> ids = resultado.getContent().stream().map(Customer::getId).toList();
        Map<Long, SaleRepository.CustomerPurchaseStats> estadisticas = ids.isEmpty() ? Collections.emptyMap()
                : ventas.estadisticasPorCliente(businessId, ids).stream()
                        .collect(Collectors.toMap(SaleRepository.CustomerPurchaseStats::getCustomerId, Function.identity()));
        return PageResponse.from(resultado, cliente -> aRespuesta(cliente, estadisticas.get(cliente.getId())));
    }

    @Transactional(readOnly = true)
    public CustomerResponse obtener(Long businessId, Long id) {
        Customer cliente = buscarDelNegocio(businessId, id);
        return aRespuesta(cliente, ventas.estadisticasPorCliente(businessId, List.of(id)).stream().findFirst().orElse(null));
    }

    @Transactional
    public CustomerResponse crear(Long businessId, CustomerRequest solicitud) {
        Customer cliente = new Customer();
        cliente.setBusinessId(businessId);
        aplicar(cliente, solicitud);
        return aRespuesta(repositorio.save(cliente), null);
    }

    @Transactional
    public CustomerResponse actualizar(Long businessId, Long id, CustomerRequest solicitud) {
        Customer cliente = buscarDelNegocio(businessId, id);
        aplicar(cliente, solicitud);
        return obtener(businessId, id);
    }

    @Transactional
    public CustomerResponse cambiarEstado(Long businessId, Long id, boolean activo) {
        buscarDelNegocio(businessId, id).setActive(activo);
        return obtener(businessId, id);
    }

    private Customer buscarDelNegocio(Long businessId, Long id) {
        return repositorio.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente"));
    }

    private void aplicar(Customer cliente, CustomerRequest solicitud) {
        cliente.setName(solicitud.name().trim());
        cliente.setPhone(opcional(solicitud.phone()));
        cliente.setEmail(opcional(solicitud.email()));
        cliente.setDocument(opcional(solicitud.document()));
    }

    private CustomerResponse aRespuesta(Customer cliente, SaleRepository.CustomerPurchaseStats stats) {
        return new CustomerResponse(cliente.getId(), cliente.getName(), cliente.getPhone(), cliente.getEmail(),
                cliente.getDocument(), cliente.isActive(),
                stats == null ? BigDecimal.ZERO : stats.getTotalPurchased(),
                stats == null ? 0 : stats.getPurchaseCount(),
                stats == null ? null : stats.getLastPurchaseAt());
    }

    private String opcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
