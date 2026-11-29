package com.pulso.inventory.service;

import com.pulso.common.audit.AuditService;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.response.PageResponse;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.inventory.dto.MovementRequest;
import com.pulso.inventory.dto.MovementResponse;
import com.pulso.inventory.entity.InventoryMovement;
import com.pulso.inventory.entity.MovementType;
import com.pulso.inventory.repository.InventoryMovementRepository;
import com.pulso.product.entity.Product;
import com.pulso.product.repository.ProductRepository;
import com.pulso.supplier.entity.Supplier;
import com.pulso.supplier.repository.SupplierRepository;
import com.pulso.user.entity.User;
import com.pulso.user.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Único lugar autorizado para cambiar el stock de un producto.
 * Regla de oro: NO hay cambio de stock sin movimiento de inventario.
 */
@Service
public class InventoryService {

    private final InventoryMovementRepository movimientos;
    private final ProductRepository productos;
    private final SupplierRepository proveedores;
    private final UserRepository usuarios;
    private final AuditService auditoria;

    public InventoryService(InventoryMovementRepository movimientos, ProductRepository productos,
                            SupplierRepository proveedores, UserRepository usuarios, AuditService auditoria) {
        this.movimientos = movimientos;
        this.productos = productos;
        this.proveedores = proveedores;
        this.usuarios = usuarios;
        this.auditoria = auditoria;
    }

    /** Movimiento hecho por una persona (entrada, salida autorizada o ajuste por conteo físico). */
    @Transactional
    public MovementResponse registrarManual(AuthenticatedUser actor, MovementRequest solicitud) {
        MovementType tipo = solicitud.type();
        if (tipo == MovementType.SALE || tipo == MovementType.SALE_CANCEL) {
            throw new BusinessRuleException("Los movimientos de venta se generan desde el módulo de ventas");
        }
        // Se bloquea la fila del producto para que dos operaciones simultáneas no se pisen.
        Product producto = productos.findOneForUpdate(actor.businessId(), solicitud.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Producto"));
        String motivo = solicitud.reason() == null || solicitud.reason().isBlank() ? null : solicitud.reason().trim();

        int cambio = switch (tipo) {
            case ENTRY -> cantidadPositiva(solicitud);
            case EXIT -> {
                exigirMotivo(motivo, "Las salidas requieren un motivo");
                yield -cantidadPositiva(solicitud);
            }
            default -> {
                exigirMotivo(motivo, "Los ajustes requieren un motivo");
                if (solicitud.newStock() == null) {
                    throw new BusinessRuleException("Indica el stock real contado (newStock)");
                }
                int diferencia = solicitud.newStock() - producto.getStock();
                if (diferencia == 0) {
                    throw new BusinessRuleException("El stock indicado es igual al actual; no hay nada que ajustar");
                }
                yield diferencia;
            }
        };

        Long proveedorId = validarProveedor(actor.businessId(), tipo, solicitud.supplierId());
        InventoryMovement movimiento = aplicar(actor, producto, tipo, cambio, motivo, proveedorId, null);
        if (tipo != MovementType.ENTRY) {
            auditoria.registrar(actor, "STOCK_" + tipo, "Product", producto.getId(),
                    "Cambio " + cambio + ", stock final " + movimiento.getStockAfter() + ". " + motivo);
        }
        return aRespuestas(List.of(movimiento)).get(0);
    }

    /**
     * Aplica un cambio de stock y deja su movimiento. El producto DEBE venir bloqueado por quien llama.
     * Si el resultado fuera negativo se rechaza: nunca se vende lo que no hay.
     */
    @Transactional
    public InventoryMovement aplicar(AuthenticatedUser actor, Product producto, MovementType tipo, int cambio,
                                     String motivo, Long proveedorId, Long ventaId) {
        int nuevoStock = producto.getStock() + cambio;
        if (nuevoStock < 0) {
            throw new BusinessRuleException("Stock insuficiente para '" + producto.getName()
                    + "'. Disponible: " + producto.getStock());
        }
        producto.setStock(nuevoStock);
        return movimientos.save(new InventoryMovement(actor.businessId(), producto.getId(), actor.userId(),
                proveedorId, ventaId, tipo, cambio, nuevoStock, motivo));
    }

    @Transactional(readOnly = true)
    public PageResponse<MovementResponse> listar(Long businessId, Long productoId, Long proveedorId,
                                                 MovementType tipo, Instant desde, Instant hasta, int pagina, int tamano) {
        Specification<InventoryMovement> filtro = (raiz, consulta, constructor) -> {
            List<Predicate> condiciones = new ArrayList<>();
            condiciones.add(constructor.equal(raiz.get("businessId"), businessId));
            if (productoId != null) {
                condiciones.add(constructor.equal(raiz.get("productId"), productoId));
            }
            if (proveedorId != null) {
                condiciones.add(constructor.equal(raiz.get("supplierId"), proveedorId));
            }
            if (tipo != null) {
                condiciones.add(constructor.equal(raiz.get("type"), tipo));
            }
            if (desde != null) {
                condiciones.add(constructor.greaterThanOrEqualTo(raiz.get("createdAt"), desde));
            }
            if (hasta != null) {
                condiciones.add(constructor.lessThan(raiz.get("createdAt"), hasta));
            }
            return constructor.and(condiciones.toArray(Predicate[]::new));
        };
        Page<InventoryMovement> resultado = movimientos.findAll(filtro,
                PageRequest.of(pagina, Math.min(tamano, 100), Sort.by(Sort.Direction.DESC, "createdAt", "id")));
        List<MovementResponse> contenido = aRespuestas(resultado.getContent());
        return new PageResponse<>(contenido, resultado.getNumber(), resultado.getSize(),
                resultado.getTotalElements(), resultado.getTotalPages());
    }

    /** Convierte movimientos a respuestas resolviendo nombres con 3 consultas en lote (evita el problema N+1). */
    private List<MovementResponse> aRespuestas(List<InventoryMovement> lista) {
        Map<Long, Product> mapaProductos = productos.findAllById(
                lista.stream().map(InventoryMovement::getProductId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(Product::getId, Function.identity()));
        Map<Long, User> mapaUsuarios = usuarios.findAllById(
                lista.stream().map(InventoryMovement::getUserId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(User::getId, Function.identity()));
        Set<Long> idsProveedor = lista.stream().map(InventoryMovement::getSupplierId)
                .filter(id -> id != null).collect(Collectors.toSet());
        Map<Long, Supplier> mapaProveedores = proveedores.findAllById(idsProveedor)
                .stream().collect(Collectors.toMap(Supplier::getId, Function.identity()));

        return lista.stream().map(m -> {
            Product producto = mapaProductos.get(m.getProductId());
            User usuario = mapaUsuarios.get(m.getUserId());
            Supplier proveedor = m.getSupplierId() == null ? null : mapaProveedores.get(m.getSupplierId());
            return new MovementResponse(m.getId(), m.getProductId(),
                    producto == null ? null : producto.getName(),
                    producto == null ? null : producto.getSku(),
                    m.getType(), m.getQuantityChange(), m.getStockAfter(), m.getReason(),
                    m.getSupplierId(), proveedor == null ? null : proveedor.getName(),
                    m.getSaleId(), usuario == null ? null : usuario.getFullName(), m.getCreatedAt());
        }).toList();
    }

    private int cantidadPositiva(MovementRequest solicitud) {
        if (solicitud.quantity() == null || solicitud.quantity() < 1) {
            throw new BusinessRuleException("Indica una cantidad mayor a 0");
        }
        return solicitud.quantity();
    }

    private void exigirMotivo(String motivo, String mensaje) {
        if (motivo == null) {
            throw new BusinessRuleException(mensaje);
        }
    }

    private Long validarProveedor(Long businessId, MovementType tipo, Long proveedorId) {
        if (proveedorId == null || tipo != MovementType.ENTRY) {
            return null;
        }
        return proveedores.findByIdAndBusinessId(proveedorId, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor")).getId();
    }
}
