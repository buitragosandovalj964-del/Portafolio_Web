package com.pulso.user.dto;

import com.pulso.user.entity.Role;
import com.pulso.user.entity.User;

public record UserResponse(Long id, String fullName, String email, Role role, boolean active) {

    public static UserResponse from(User usuario) {
        return new UserResponse(usuario.getId(), usuario.getFullName(), usuario.getEmail(),
                usuario.getRole(), usuario.isActive());
    }
}
