package com.pulso.inventory.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Fila del libro de movimientos. Es inmutable: nunca se edita ni se borra, solo se agregan nuevos movimientos. */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "inventory_movement")
public class InventoryMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "business_id", nullable = false, updatable = false)
    private Long businessId;

    @Column(name = "product_id", nullable = false, updatable = false)
    private Long productId;

    @Column(name = "user_id", nullable = false, updatable = false)
    private Long userId;

    @Column(name = "supplier_id", updatable = false)
    private Long supplierId;

    @Column(name = "sale_id", updatable = false)
    private Long saleId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private MovementType type;

    @Column(name = "quantity_change", nullable = false, updatable = false)
    private int quantityChange;

    @Column(name = "stock_after", nullable = false, updatable = false)
    private int stockAfter;

    @Column(updatable = false)
    private String reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public InventoryMovement(Long businessId, Long productId, Long userId, Long supplierId, Long saleId,
                             MovementType type, int quantityChange, int stockAfter, String reason) {
        this.businessId = businessId;
        this.productId = productId;
        this.userId = userId;
        this.supplierId = supplierId;
        this.saleId = saleId;
        this.type = type;
        this.quantityChange = quantityChange;
        this.stockAfter = stockAfter;
        this.reason = reason;
    }
}
