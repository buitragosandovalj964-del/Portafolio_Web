package com.pulso.common.time;

import com.pulso.common.exception.BusinessRuleException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

/**
 * Rango de fechas [from, to] INCLUSIVO, interpretado en la zona horaria del negocio (Colombia),
 * y convertido a instantes UTC [inicio, finExclusivo) para consultar la base de datos.
 * Así "ventas de hoy" significa hoy en Bogotá, no hoy en UTC.
 */
public record DateRange(LocalDate from, LocalDate to, Instant start, Instant endExclusive) {

    private static final long MAXIMO_DIAS = 366;

    public static DateRange of(LocalDate desde, LocalDate hasta, ZoneId zona) {
        if (desde == null || hasta == null) {
            throw new BusinessRuleException("Indica las fechas 'from' y 'to'");
        }
        if (hasta.isBefore(desde)) {
            throw new BusinessRuleException("La fecha final no puede ser anterior a la inicial");
        }
        if (ChronoUnit.DAYS.between(desde, hasta) > MAXIMO_DIAS) {
            throw new BusinessRuleException("El rango máximo es de un año");
        }
        return new DateRange(desde, hasta,
                desde.atStartOfDay(zona).toInstant(),
                hasta.plusDays(1).atStartOfDay(zona).toInstant());
    }

    /** Versión para filtros opcionales: devuelve null en el extremo que no se envió. */
    public static Instant inicioOpcional(LocalDate desde, ZoneId zona) {
        return desde == null ? null : desde.atStartOfDay(zona).toInstant();
    }

    public static Instant finOpcional(LocalDate hasta, ZoneId zona) {
        return hasta == null ? null : hasta.plusDays(1).atStartOfDay(zona).toInstant();
    }
}
