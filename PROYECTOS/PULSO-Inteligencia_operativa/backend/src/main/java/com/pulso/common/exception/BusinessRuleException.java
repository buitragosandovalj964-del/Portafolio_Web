package com.pulso.common.exception;

/** Se violó una regla de negocio (ej: stock insuficiente). Se responde con HTTP 422. */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String mensaje) {
        super(mensaje);
    }
}
