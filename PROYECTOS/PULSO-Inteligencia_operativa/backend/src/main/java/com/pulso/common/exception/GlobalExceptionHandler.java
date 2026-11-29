package com.pulso.common.exception;

import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * Manejo global de errores. Responde con el estándar RFC 7807 (ProblemDetail)
 * y nunca expone trazas ni detalles internos al cliente.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger registro = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail manejarNoEncontrado(ResourceNotFoundException excepcion) {
        return problema(HttpStatus.NOT_FOUND, excepcion.getMessage());
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ProblemDetail manejarReglaNegocio(BusinessRuleException excepcion) {
        return problema(HttpStatus.UNPROCESSABLE_ENTITY, excepcion.getMessage());
    }

    @ExceptionHandler(ConflictException.class)
    public ProblemDetail manejarConflicto(ConflictException excepcion) {
        return problema(HttpStatus.CONFLICT, excepcion.getMessage());
    }

    @ExceptionHandler(TooManyRequestsException.class)
    public ProblemDetail manejarDemasiadosIntentos(TooManyRequestsException excepcion) {
        return problema(HttpStatus.TOO_MANY_REQUESTS, excepcion.getMessage());
    }

    @ExceptionHandler({BadCredentialsException.class, DisabledException.class})
    public ProblemDetail manejarCredenciales(RuntimeException excepcion) {
        // Mensaje genérico: no revelamos si el correo existe o si la cuenta está inactiva.
        return problema(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail manejarAccesoDenegado(AccessDeniedException excepcion) {
        return problema(HttpStatus.FORBIDDEN, "No tienes permisos para realizar esta acción");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail manejarValidacion(MethodArgumentNotValidException excepcion) {
        Map<String, String> errores = new LinkedHashMap<>();
        excepcion.getBindingResult().getFieldErrors()
                .forEach(error -> errores.putIfAbsent(error.getField(), error.getDefaultMessage()));
        ProblemDetail problema = problema(HttpStatus.BAD_REQUEST, "Hay datos inválidos en la solicitud");
        problema.setProperty("errors", errores);
        return problema;
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ProblemDetail manejarSolicitudMalFormada(Exception excepcion) {
        return problema(HttpStatus.BAD_REQUEST, "La solicitud está mal formada");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail manejarIntegridad(DataIntegrityViolationException excepcion) {
        registro.warn("Violación de integridad: {}", excepcion.getMostSpecificCause().getMessage());
        return problema(HttpStatus.CONFLICT, "La operación viola una restricción de datos (duplicado o dato en uso)");
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail manejarInesperado(Exception excepcion) {
        registro.error("Error inesperado", excepcion);
        return problema(HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error inesperado");
    }

    private ProblemDetail problema(HttpStatus estado, String detalle) {
        return ProblemDetail.forStatusAndDetail(estado, detalle);
    }
}
