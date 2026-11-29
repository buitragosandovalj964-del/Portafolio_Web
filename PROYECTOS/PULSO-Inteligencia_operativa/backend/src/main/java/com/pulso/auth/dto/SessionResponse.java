package com.pulso.auth.dto;

import com.pulso.business.dto.BusinessResponse;
import com.pulso.user.dto.UserResponse;

/** Quién es el usuario y a qué negocio pertenece. */
public record SessionResponse(UserResponse user, BusinessResponse business) {
}
