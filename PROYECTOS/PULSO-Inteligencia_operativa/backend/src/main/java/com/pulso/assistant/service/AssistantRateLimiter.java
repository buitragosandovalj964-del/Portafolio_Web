package com.pulso.assistant.service;

import com.pulso.common.exception.TooManyRequestsException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Límite de consumo por usuario: 20 preguntas cada 10 minutos.
 * Hoy el asistente no cuesta dinero, pero el límite ya existe para cuando se conecte un servicio externo de pago.
 */
@Component
public class AssistantRateLimiter {

    static final int MAXIMO = 20;
    static final Duration VENTANA = Duration.ofMinutes(10);

    private final Map<Long, Deque<Instant>> consultasPorUsuario = new ConcurrentHashMap<>();
    private final Clock reloj;

    public AssistantRateLimiter(Clock reloj) {
        this.reloj = reloj;
    }

    public void registrarConsulta(Long usuarioId) {
        Deque<Instant> consultas = consultasPorUsuario.computeIfAbsent(usuarioId, id -> new ArrayDeque<>());
        synchronized (consultas) {
            Instant limite = reloj.instant().minus(VENTANA);
            while (!consultas.isEmpty() && consultas.peekFirst().isBefore(limite)) {
                consultas.pollFirst();
            }
            if (consultas.size() >= MAXIMO) {
                throw new TooManyRequestsException("Hiciste muchas preguntas seguidas. Espera unos minutos e intenta de nuevo");
            }
            consultas.addLast(reloj.instant());
        }
    }
}
