package com.pulso.category.dto;

import com.pulso.category.entity.Category;

public record CategoryResponse(Long id, String name, String description) {

    public static CategoryResponse from(Category categoria) {
        return new CategoryResponse(categoria.getId(), categoria.getName(), categoria.getDescription());
    }
}
