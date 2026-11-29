package com.pulso.common.exception;

/**
 * Recurso inexistente O que pertenece a otro negocio. No se distingue a propósito:
 * así un usuario no puede descubrir qué IDs existen en otros negocios.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String recurso) {
        super(recurso + " no encontrado");
    }
}
