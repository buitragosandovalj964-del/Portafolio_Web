package com.pulso.inventory.entity;

/**
 * Tipos de movimiento de inventario.
 * ENTRY / EXIT / ADJUSTMENT los registra una persona; SALE / SALE_CANCEL los genera el módulo de ventas.
 */
public enum MovementType {
    ENTRY,
    EXIT,
    ADJUSTMENT,
    SALE,
    SALE_CANCEL
}
