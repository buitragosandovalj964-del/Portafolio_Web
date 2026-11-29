package com.pulso.product.service;

import com.pulso.category.entity.Category;
import com.pulso.category.repository.CategoryRepository;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.exception.ConflictException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.response.PageResponse;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.inventory.entity.MovementType;
import com.pulso.inventory.service.InventoryService;
import com.pulso.product.dto.ProductRequest;
import com.pulso.product.dto.ProductResponse;
import com.pulso.product.entity.Product;
import com.pulso.product.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    /** Solo se puede ordenar por estas columnas (evita que el cliente ordene por campos internos). */
    private static final Set<String> CAMPOS_ORDENABLES = Set.of("name", "sku", "salePrice", "costPrice", "stock", "createdAt");
    private static final List<BigDecimal> TARIFAS_IVA = List.of(new BigDecimal("0"), new BigDecimal("5"), new BigDecimal("19"));

    private final ProductRepository repositorio;
    private final CategoryRepository categorias;
    private final InventoryService inventario;

    public ProductService(ProductRepository repositorio, CategoryRepository categorias, InventoryService inventario) {
        this.repositorio = repositorio;
        this.categorias = categorias;
        this.inventario = inventario;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> buscar(Long businessId, String texto, Long categoriaId, Boolean activo,
                                                boolean soloStockBajo, int pagina, int tamano, String ordenarPor,
                                                boolean descendente) {
        String campo = CAMPOS_ORDENABLES.contains(ordenarPor) ? ordenarPor : "name";
        Pageable paginacion = PageRequest.of(pagina, Math.min(tamano, 100),
                Sort.by(descendente ? Sort.Direction.DESC : Sort.Direction.ASC, campo));

        Specification<Product> filtro = (raiz, consulta, constructor) -> {
            List<Predicate> condiciones = new ArrayList<>();
            condiciones.add(constructor.equal(raiz.get("businessId"), businessId));
            if (texto != null && !texto.isBlank()) {
                String patron = "%" + texto.trim().toLowerCase() + "%";
                condiciones.add(constructor.or(
                        constructor.like(constructor.lower(raiz.get("name")), patron),
                        constructor.like(constructor.lower(raiz.get("sku")), patron),
                        constructor.like(constructor.lower(raiz.get("barcode")), patron)));
            }
            if (categoriaId != null) {
                condiciones.add(constructor.equal(raiz.get("categoryId"), categoriaId));
            }
            if (activo != null) {
                condiciones.add(constructor.equal(raiz.get("active"), activo));
            }
            if (soloStockBajo) {
                condiciones.add(constructor.lessThanOrEqualTo(raiz.get("stock"), raiz.<Integer>get("minStock")));
            }
            return constructor.and(condiciones.toArray(Predicate[]::new));
        };

        Page<Product> resultado = repositorio.findAll(filtro, paginacion);
        Map<Long, String> nombres = nombresDeCategorias(businessId);
        return PageResponse.from(resultado, p -> ProductResponse.from(p, nombres.get(p.getCategoryId())));
    }

    @Transactional(readOnly = true)
    public ProductResponse obtener(Long businessId, Long id) {
        return aRespuesta(buscarDelNegocio(businessId, id));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> stockBajo(Long businessId, int limite) {
        Map<Long, String> nombres = nombresDeCategorias(businessId);
        return repositorio.findLowStock(businessId, PageRequest.of(0, Math.min(limite, 100))).stream()
                .map(p -> ProductResponse.from(p, nombres.get(p.getCategoryId())))
                .toList();
    }

    @Transactional
    public ProductResponse crear(AuthenticatedUser actor, ProductRequest solicitud) {
        Long businessId = actor.businessId();
        validarUnicidad(businessId, solicitud, null);
        Product producto = new Product();
        producto.setBusinessId(businessId);
        aplicar(producto, solicitud);
        producto.setStock(0);
        repositorio.save(producto);

        // El stock inicial entra como un movimiento más: así el historial siempre cuadra con el saldo.
        int stockInicial = solicitud.initialStock() == null ? 0 : solicitud.initialStock();
        if (stockInicial > 0) {
            inventario.aplicar(actor, producto, MovementType.ENTRY, stockInicial, "Stock inicial", null, null);
        }
        return aRespuesta(producto);
    }

    @Transactional
    public ProductResponse actualizar(Long businessId, Long id, ProductRequest solicitud) {
        Product producto = buscarDelNegocio(businessId, id);
        validarUnicidad(businessId, solicitud, id);
        aplicar(producto, solicitud);
        return aRespuesta(producto);
    }

    /** Los productos no se borran (tienen historial de ventas): se activan o desactivan. */
    @Transactional
    public ProductResponse cambiarEstado(Long businessId, Long id, boolean activo) {
        Product producto = buscarDelNegocio(businessId, id);
        producto.setActive(activo);
        return aRespuesta(producto);
    }

    private void aplicar(Product producto, ProductRequest solicitud) {
        // compareTo (no equals): 19 y 19.00 son la misma tarifa.
        if (TARIFAS_IVA.stream().noneMatch(tarifa -> tarifa.compareTo(solicitud.taxRate()) == 0)) {
            throw new BusinessRuleException("La tarifa de IVA debe ser 0, 5 o 19");
        }
        if (solicitud.categoryId() != null) {
            categorias.findByIdAndBusinessId(solicitud.categoryId(), producto.getBusinessId())
                    .orElseThrow(() -> new ResourceNotFoundException("Categoría"));
        }
        producto.setSku(solicitud.sku().trim());
        producto.setName(solicitud.name().trim());
        producto.setDescription(opcional(solicitud.description()));
        producto.setBarcode(opcional(solicitud.barcode()));
        producto.setImageUrl(opcional(solicitud.imageUrl()));
        producto.setUnit(opcional(solicitud.unit()) == null ? "unidad" : solicitud.unit().trim());
        producto.setCategoryId(solicitud.categoryId());
        producto.setCostPrice(solicitud.costPrice());
        producto.setSalePrice(solicitud.salePrice());
        producto.setTaxRate(solicitud.taxRate());
        producto.setMinStock(solicitud.minStock());
    }

    private void validarUnicidad(Long businessId, ProductRequest solicitud, Long idActual) {
        String sku = solicitud.sku().trim();
        boolean skuRepetido = idActual == null
                ? repositorio.existsByBusinessIdAndSkuIgnoreCase(businessId, sku)
                : repositorio.existsByBusinessIdAndSkuIgnoreCaseAndIdNot(businessId, sku, idActual);
        if (skuRepetido) {
            throw new ConflictException("Ya existe un producto con ese SKU");
        }
        String codigo = opcional(solicitud.barcode());
        if (codigo != null) {
            boolean codigoRepetido = idActual == null
                    ? repositorio.existsByBusinessIdAndBarcode(businessId, codigo)
                    : repositorio.existsByBusinessIdAndBarcodeAndIdNot(businessId, codigo, idActual);
            if (codigoRepetido) {
                throw new ConflictException("Ya existe un producto con ese código de barras");
            }
        }
    }

    private Product buscarDelNegocio(Long businessId, Long id) {
        return repositorio.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Producto"));
    }

    private ProductResponse aRespuesta(Product producto) {
        String categoria = producto.getCategoryId() == null ? null
                : categorias.findById(producto.getCategoryId()).map(Category::getName).orElse(null);
        return ProductResponse.from(producto, categoria);
    }

    private Map<Long, String> nombresDeCategorias(Long businessId) {
        return categorias.findByBusinessIdOrderByNameAsc(businessId).stream()
                .collect(Collectors.toMap(Category::getId, Category::getName, (a, b) -> a, java.util.HashMap::new));
    }

    private String opcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
