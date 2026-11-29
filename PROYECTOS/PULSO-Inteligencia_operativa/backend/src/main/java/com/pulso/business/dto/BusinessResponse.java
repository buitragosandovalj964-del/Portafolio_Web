package com.pulso.business.dto;

import com.pulso.business.entity.Business;

public record BusinessResponse(Long id, String name, String taxId, String phone, String address, String currency) {

    public static BusinessResponse from(Business negocio) {
        return new BusinessResponse(negocio.getId(), negocio.getName(), negocio.getTaxId(),
                negocio.getPhone(), negocio.getAddress(), negocio.getCurrency());
    }
}
