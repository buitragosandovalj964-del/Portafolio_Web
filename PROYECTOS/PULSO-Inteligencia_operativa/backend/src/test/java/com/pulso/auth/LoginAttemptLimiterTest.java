package com.pulso.auth;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.pulso.auth.service.LoginAttemptLimiter;
import com.pulso.common.exception.TooManyRequestsException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Límite de intentos de login")
class LoginAttemptLimiterTest {

    /** Reloj controlable para simular el paso del tiempo sin esperar. */
    private static class RelojMutable extends Clock {
        private final AtomicReference<Instant> ahora = new AtomicReference<>(Instant.parse("2026-01-01T10:00:00Z"));

        void avanzar(Duration duracion) {
            ahora.updateAndGet(i -> i.plus(duracion));
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zona) {
            return this;
        }

        @Override
        public Instant instant() {
            return ahora.get();
        }
    }

    @Test
    @DisplayName("bloquea tras 5 fallos y se libera pasada la ventana de 15 minutos")
    void bloqueaYSeLibera() {
        RelojMutable reloj = new RelojMutable();
        LoginAttemptLimiter limitador = new LoginAttemptLimiter(reloj);

        for (int i = 0; i < 5; i++) {
            limitador.verificarPermitido("ana@test|1.1.1.1");
            limitador.registrarFallo("ana@test|1.1.1.1");
        }
        assertThatThrownBy(() -> limitador.verificarPermitido("ana@test|1.1.1.1"))
                .isInstanceOf(TooManyRequestsException.class);

        reloj.avanzar(Duration.ofMinutes(16));
        assertThatCode(() -> limitador.verificarPermitido("ana@test|1.1.1.1")).doesNotThrowAnyException();
    }

    @Test
    @DisplayName("un login exitoso limpia los fallos acumulados")
    void exitoLimpia() {
        LoginAttemptLimiter limitador = new LoginAttemptLimiter(new RelojMutable());
        for (int i = 0; i < 4; i++) {
            limitador.registrarFallo("luis@test|2.2.2.2");
        }
        limitador.limpiar("luis@test|2.2.2.2");
        limitador.registrarFallo("luis@test|2.2.2.2");
        assertThatCode(() -> limitador.verificarPermitido("luis@test|2.2.2.2")).doesNotThrowAnyException();
    }

    @Test
    @DisplayName("los fallos de una clave no afectan a otra")
    void clavesIndependientes() {
        LoginAttemptLimiter limitador = new LoginAttemptLimiter(new RelojMutable());
        for (int i = 0; i < 5; i++) {
            limitador.registrarFallo("a|1");
        }
        assertThatCode(() -> limitador.verificarPermitido("b|1")).doesNotThrowAnyException();
    }
}
