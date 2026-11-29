package com.pulso.sale.service;

import com.pulso.business.service.BusinessService;
import com.pulso.common.audit.AuditService;
import com.pulso.common.entity.PaymentMethod;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.response.PageResponse;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.customer.entity.Customer;
import com.pulso.customer.repository.CustomerRepository;
import com.pulso.inventory.entity.MovementType;
import com.pulso.inventory.service.InventoryService;
import com.pulso.product.entity.Product;
import com.pulso.product.repository.ProductRepository;
import com.pulso.sale.dto.CreateSaleRequest;
import com.pulso.sale.dto.SaleResponse;
import com.pulso.sale.dto.SaleSummaryResponse;
import com.pulso.sale.entity.Sale;
import com.pulso.sale.entity.SaleItem;
import com.pulso.sale.entity.SaleStatus;
import com.pulso.sale.repository.SaleRepository;
import com.pulso.user.entity.Role;
import com.pulso.user.entity.User;
import com.pulso.user.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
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

/**
 * Registro y anulación de ventas.
 *
 * Todo ocurre en UNA transacción: o se guarda la venta, sus líneas y los movimientos de inventario,
 * o no se guarda nada. Si algo falla (ej: stock insuficiente) se hace rollback completo.
 */
@Service
public class SaleService {

    private final SaleRepository ventas;
    private final ProductRepository productos;
    private final CustomerRepository clientes;
    private final UserRepository usuarios;
    private final InventoryService inventario;
    private final BusinessService negocios;
    private final AuditService auditoria;
    private final SaleCalculator calculadora;

    public SaleService(SaleRepository ventas, ProductRepository productos, CustomerRepository clientes,
                       UserRepository usuarios, InventoryService inventario, BusinessService negocios,
                       AuditService auditoria, SaleCalculator calculadora) {
        this.ventas = ventas;
        this.productos = productos;
        this.clientes = clientes;
        this.usuarios = usuarios;
        this.inventario = inventario;
        this.negocios = negocios;
        this.auditoria = auditoria;
        this.calculadora = calculadora;
    }

    @Transactional
    public SaleResponse crear(AuthenticatedUser actor, CreateSaleRequest solicitud) {
        Long businessId = actor.businessId();

        // 1. Unir líneas repetidas del mismo producto (si llegan dos veces, se suman).
        Map<Long, Integer> cantidades = new LinkedHashMap<>();
        solicitud.items().forEach(item -> cantidades.merge(item.productId(), item.quantity(), Integer::sum));

        // 2. Bloquear los productos EN ORDEN de id. Desde aquí, nadie más puede cambiar su stock
        //    hasta que esta transacción termine (evita vender dos veces la última unidad).
        List<Long> ids = cantidades.keySet().stream().sorted().toList();
        Map<Long, Product> productosBloqueados = productos.findAllForUpdate(businessId, ids).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        if (productosBloqueados.size() != ids.size()) {
            throw new ResourceNotFoundException("Producto");
        }

        Customer cliente = solicitud.customerId() == null ? null
                : clientes.findByIdAndBusinessId(solicitud.customerId(), businessId)
                        .filter(Customer::isActive)
                        .orElseThrow(() -> new ResourceNotFoundException("Cliente"));

        // 3. Calcular TODO desde los datos de la base de datos. El cliente solo envía ids y cantidades.
        List<SaleItem> lineas = new ArrayList<>();
        for (Map.Entry<Long, Integer> entrada : cantidades.entrySet()) {
            Product producto = productosBloqueados.get(entrada.getKey());
            if (!producto.isActive()) {
                throw new BusinessRuleException("El producto '" + producto.getName() + "' está inactivo");
            }
            BigDecimal totalLinea = calculadora.totalDeLinea(producto.getSalePrice(), entrada.getValue());
            SaleItem linea = new SaleItem();
            linea.setProductId(producto.getId());
            linea.setProductName(producto.getName());
            linea.setQuantity(entrada.getValue());
            linea.setUnitPrice(producto.getSalePrice());
            linea.setUnitCost(producto.getCostPrice());
            linea.setTaxRate(producto.getTaxRate());
            linea.setLineTotal(totalLinea);
            linea.setTaxAmount(calculadora.ivaIncluido(totalLinea, producto.getTaxRate()));
            lineas.add(linea);
        }
        SaleCalculator.Totales totales = calculadora.totales(
                lineas.stream().map(SaleItem::getLineTotal).toList(),
                lineas.stream().map(SaleItem::getTaxAmount).toList(),
                solicitud.discount(), actor.role());

        // 4. Crear la venta con su consecutivo.
        Sale venta = new Sale();
        venta.setBusinessId(businessId);
        venta.setSaleNumber(negocios.siguienteNumeroVenta(businessId));
        venta.setUserId(actor.userId());
        venta.setCustomerId(cliente == null ? null : cliente.getId());
        venta.setPaymentMethod(solicitud.paymentMethod());
        venta.setSubtotal(totales.subtotal());
        venta.setDiscount(totales.descuento());
        venta.setTaxAmount(totales.iva());
        venta.setTotal(totales.total());
        lineas.forEach(venta::agregarItem);
        ventas.save(venta);

        // 5. Descontar inventario. Cada descuento deja su movimiento; si no alcanza el stock lanza
        //    excepción y TODA la transacción se revierte (la venta no queda a medias).
        for (SaleItem linea : lineas) {
            inventario.aplicar(actor, productosBloqueados.get(linea.getProductId()), MovementType.SALE,
                    -linea.getQuantity(), "Venta #" + venta.getSaleNumber(), null, venta.getId());
        }
        return aRespuesta(venta);
    }

    @Transactional
    public SaleResponse anular(AuthenticatedUser actor, Long ventaId, String motivo) {
        Sale venta = ventas.findOneForUpdate(ventaId, actor.businessId())
                .orElseThrow(() -> new ResourceNotFoundException("Venta"));
        if (venta.getStatus() == SaleStatus.CANCELLED) {
            throw new BusinessRuleException("La venta ya fue anulada");
        }

        List<Long> ids = venta.getItems().stream().map(SaleItem::getProductId).sorted().toList();
        Map<Long, Product> bloqueados = productos.findAllForUpdate(actor.businessId(), ids).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        for (SaleItem linea : venta.getItems()) {
            inventario.aplicar(actor, bloqueados.get(linea.getProductId()), MovementType.SALE_CANCEL,
                    linea.getQuantity(), "Anulación venta #" + venta.getSaleNumber() + ": " + motivo.trim(),
                    null, venta.getId());
        }
        venta.setStatus(SaleStatus.CANCELLED);
        venta.setCancelReason(motivo.trim());
        venta.setCancelledAt(Instant.now());
        venta.setCancelledBy(actor.userId());
        auditoria.registrar(actor, "SALE_CANCELLED", "Sale", venta.getId(),
                "Venta #" + venta.getSaleNumber() + ": " + motivo.trim());
        return aRespuesta(venta);
    }

    @Transactional(readOnly = true)
    public SaleResponse obtener(AuthenticatedUser actor, Long ventaId) {
        Sale venta = ventas.findByIdAndBusinessId(ventaId, actor.businessId())
                .orElseThrow(() -> new ResourceNotFoundException("Venta"));
        // Un cajero solo ve sus propias ventas. Se responde "no encontrada" para no revelar que existe.
        if (actor.role() == Role.CASHIER && !venta.getUserId().equals(actor.userId())) {
            throw new ResourceNotFoundException("Venta");
        }
        return aRespuesta(venta);
    }

    @Transactional(readOnly = true)
    public PageResponse<SaleSummaryResponse> listar(AuthenticatedUser actor, Instant desde, Instant hasta,
                                                    SaleStatus estado, PaymentMethod metodo, Long clienteId,
                                                    Long vendedorId, int pagina, int tamano) {
        // El filtro por vendedor se IMPONE en backend para el cajero, sin importar qué envíe el cliente.
        Long vendedorEfectivo = actor.role() == Role.CASHIER ? actor.userId() : vendedorId;

        Specification<Sale> filtro = (raiz, consulta, constructor) -> {
            List<Predicate> condiciones = new ArrayList<>();
            condiciones.add(constructor.equal(raiz.get("businessId"), actor.businessId()));
            if (desde != null) {
                condiciones.add(constructor.greaterThanOrEqualTo(raiz.get("createdAt"), desde));
            }
            if (hasta != null) {
                condiciones.add(constructor.lessThan(raiz.get("createdAt"), hasta));
            }
            if (estado != null) {
                condiciones.add(constructor.equal(raiz.get("status"), estado));
            }
            if (metodo != null) {
                condiciones.add(constructor.equal(raiz.get("paymentMethod"), metodo));
            }
            if (clienteId != null) {
                condiciones.add(constructor.equal(raiz.get("customerId"), clienteId));
            }
            if (vendedorEfectivo != null) {
                condiciones.add(constructor.equal(raiz.get("userId"), vendedorEfectivo));
            }
            return constructor.and(condiciones.toArray(Predicate[]::new));
        };
        Page<Sale> resultado = ventas.findAll(filtro,
                PageRequest.of(pagina, Math.min(tamano, 100), Sort.by(Sort.Direction.DESC, "createdAt", "id")));

        Map<Long, String> usuariosPorId = usuarios.findAllById(
                resultado.getContent().stream().map(Sale::getUserId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(User::getId, User::getFullName));
        Map<Long, String> clientesPorId = clientes.findAllById(
                resultado.getContent().stream().map(Sale::getCustomerId)
                        .filter(id -> id != null).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(Customer::getId, Customer::getName));

        return PageResponse.from(resultado, venta -> new SaleSummaryResponse(venta.getId(), venta.getSaleNumber(),
                venta.getStatus(), venta.getPaymentMethod(), venta.getTotal(),
                venta.getCustomerId() == null ? null : clientesPorId.get(venta.getCustomerId()),
                usuariosPorId.get(venta.getUserId()), venta.getCreatedAt()));
    }

    private SaleResponse aRespuesta(Sale venta) {
        String vendedor = usuarios.findById(venta.getUserId()).map(User::getFullName).orElse(null);
        String cliente = venta.getCustomerId() == null ? null
                : clientes.findById(venta.getCustomerId()).map(Customer::getName).orElse(null);
        List<SaleResponse.Item> lineas = venta.getItems().stream()
                .map(l -> new SaleResponse.Item(l.getProductId(), l.getProductName(), l.getQuantity(),
                        l.getUnitPrice(), l.getTaxRate(), l.getLineTotal()))
                .toList();
        return new SaleResponse(venta.getId(), venta.getSaleNumber(), venta.getStatus(), venta.getPaymentMethod(),
                venta.getSubtotal(), venta.getDiscount(), venta.getTaxAmount(), venta.getTotal(),
                venta.getCustomerId(), cliente, venta.getUserId(), vendedor, venta.getCancelReason(),
                venta.getCancelledAt(), venta.getCreatedAt(), lineas);
    }
}
