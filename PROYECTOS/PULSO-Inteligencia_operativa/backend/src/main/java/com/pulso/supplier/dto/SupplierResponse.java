package com.pulso.supplier.dto;

import com.pulso.supplier.entity.Supplier;

public record SupplierResponse(Long id, String name, String taxId, String contactName, String phone,
                               String email, String address, boolean active) {

    public static SupplierResponse from(Supplier proveedor) {
        return new SupplierResponse(proveedor.getId(), proveedor.getName(), proveedor.getTaxId(),
                proveedor.getContactName(), proveedor.getPhone(), proveedor.getEmail(), proveedor.getAddress(),
                proveedor.isActive());
    }
}
