package com.pulso.common.response;

import java.util.List;
import java.util.function.Function;
import org.springframework.data.domain.Page;

/** Respuesta paginada estable para el frontend (no exponemos el objeto Page de Spring). */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <E, T> PageResponse<T> from(Page<E> pagina, Function<E, T> convertidor) {
        return new PageResponse<>(
                pagina.getContent().stream().map(convertidor).toList(),
                pagina.getNumber(),
                pagina.getSize(),
                pagina.getTotalElements(),
                pagina.getTotalPages());
    }
}
