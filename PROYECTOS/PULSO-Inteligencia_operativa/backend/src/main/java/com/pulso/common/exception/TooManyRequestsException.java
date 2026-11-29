package com.pulso.common.exception;

/** Se superó un límite de intentos. Se responde con HTTP 429. */
public class TooManyRequestsException extends RuntimeException {
    public TooManyRequestsException(String mensaje) {
        super(mensaje);
    }
}
