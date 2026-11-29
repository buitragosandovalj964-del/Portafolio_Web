package com.pulso.auth.service;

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
 * Limita los intentos fallidos de login por (correo + IP) para frenar la fuerza bruta.
 * Vive en memoria: suficiente para una sola instancia. Con varias instancias habría
 * que moverlo a Redis o a la base de datos (queda documentado en el roadmap).
 */
@Component
public class LoginAttemptLimiter {

    static final int MAXIMO_INTENTOS = 5;
    static final Duration VENTANA = Duration.ofMinutes(15);

    private final Map<String, Deque<Instant>> fallosPorClave = new ConcurrentHashMap<>();
    private final Clock reloj;

    public LoginAttemptLimiter(Clock reloj) {
        this.reloj = reloj;
    }

    public void verificarPermitido(String clave) {
        Deque<Instant> fallos = fallosPorClave.get(clave);
        if (fallos == null) {
            return;
        }
        synchronized (fallos) {
            depurar(fallos);
            if (fallos.size() >= MAXIMO_INTENTOS) {
                throw new TooManyRequestsException("Demasiados intentos fallidos. Intenta de nuevo en unos minutos");
            }
        }
    }

    public void registrarFallo(String clave) {
        Deque<Instant> fallos = fallosPorClave.computeIfAbsent(clave, k -> new ArrayDeque<>());
        synchronized (fallos) {
            depurar(fallos);
            fallos.addLast(reloj.instant());
        }
    }

    public void limpiar(String clave) {
        fallosPorClave.remove(clave);
    }

    private void depurar(Deque<Instant> fallos) {
        Instant limite = reloj.instant().minus(VENTANA);
        while (!fallos.isEmpty() && fallos.peekFirst().isBefore(limite)) {
            fallos.pollFirst();
        }
    }
}
