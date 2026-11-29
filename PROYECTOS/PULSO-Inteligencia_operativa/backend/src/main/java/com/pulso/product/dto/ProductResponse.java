package com.pulso.product.dto;

import com.pulso.product.entity.Product;
import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String sku,
        String name,
        String description,
        String barcode,
        String imageUrl,
        String unit,
        Long categoryId,
        String categoryName,
        BigDecimal costPrice,
        BigDecimal salePrice,
        BigDecimal taxRate,
        int stock,
        int minStock,
        boolean lowStock,
        boolean active) {

    public static ProductResponse from(Product producto, String nombreCategoria) {
        return new ProductResponse(producto.getId(), producto.getSku(), producto.getName(),
                producto.getDescription(), producto.getBarcode(), producto.getImageUrl(), producto.getUnit(),
                producto.getCategoryId(), nombreCategoria, producto.getCostPrice(), producto.getSalePrice(),
                producto.getTaxRate(), producto.getStock(), producto.getMinStock(), producto.isLowStock(),
                producto.isActive());
    }
}
