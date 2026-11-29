package com.pulso.common.exception;

/** Conflicto con el estado actual (ej: SKU duplicado). Se responde con HTTP 409. */
public class ConflictException extends RuntimeException {
    public ConflictException(String mensaje) {
        super(mensaje);
    }
}
