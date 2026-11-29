package com.pulso.product.entity;

import com.pulso.common.entity.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Producto. IMPORTANTE: el campo "stock" solo debe modificarse desde InventoryService,
 * para que cada cambio deje su movimiento de inventario (trazabilidad).
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "product")
public class Product extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "business_id", nullable = false, updatable = false)
    private Long businessId;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(nullable = false)
    private String sku;

    @Column(nullable = false)
    private String name;

    private String description;

    private String barcode;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(nullable = false)
    private String unit = "unidad";

    @Column(name = "cost_price", nullable = false)
    private BigDecimal costPrice;

    /** Precio de venta con IVA incluido. */
    @Column(name = "sale_price", nullable = false)
    private BigDecimal salePrice;

    @Column(name = "tax_rate", nullable = false)
    private BigDecimal taxRate = BigDecimal.ZERO;

    @Column(nullable = false)
    private int stock;

    @Column(name = "min_stock", nullable = false)
    private int minStock;

    @Column(nullable = false)
    private boolean active = true;

    public boolean isLowStock() {
        return stock <= minStock;
    }
}
