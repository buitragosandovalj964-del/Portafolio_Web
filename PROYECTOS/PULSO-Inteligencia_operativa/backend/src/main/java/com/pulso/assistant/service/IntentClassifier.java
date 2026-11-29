package com.pulso.assistant.service;

import java.text.Normalizer;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

/**
 * Traduce una pregunta en español a una intención de la lista cerrada {@link Intent}.
 *
 * Hoy usa reglas por palabras clave (determinista, gratis, sin enviar datos a terceros).
 * Para usar un LLM en el futuro, bastaría con reemplazar ESTA clase por una que le pida al modelo elegir
 * una intención y sus parámetros; la ejecución seguiría pasando por las mismas herramientas controladas.
 */
@Component
public class IntentClassifier {

    private static final Pattern DIGITOS = Pattern.compile("(\\d{1,4})");
    private static final Map<String, Integer> NUMEROS_EN_LETRAS = Map.ofEntries(
            Map.entry("un", 1), Map.entry("uno", 1), Map.entry("dos", 2), Map.entry("tres", 3), Map.entry("cuatro", 4),
            Map.entry("cinco", 5), Map.entry("seis", 6), Map.entry("siete", 7), Map.entry("ocho", 8),
            Map.entry("nueve", 9), Map.entry("diez", 10), Map.entry("quince", 15), Map.entry("veinte", 20),
            Map.entry("treinta", 30), Map.entry("cincuenta", 50), Map.entry("cien", 100));

    public Intent clasificar(String pregunta) {
        String texto = normalizar(pregunta);

        if (contiene(texto, "reabastec", "reponer", "reposicion", "pedir", "comprar mas", "surtir")) {
            return Intent.RESTOCK;
        }
        if (contiene(texto, "gasto")) {
            return Intent.TOP_EXPENSES;
        }
        if (contiene(texto, "categoria")) {
            return Intent.TOP_CATEGORY;
        }
        if (contiene(texto, "menos de", "menos que", "pocas unidades", "poco stock", "quedan")) {
            return Intent.LOW_STOCK_THRESHOLD;
        }
        if (contiene(texto, "stock bajo", "stock minimo", "agotad", "se acaba")) {
            return Intent.LOW_STOCK_MINIMUM;
        }
        if (contiene(texto, "mas vendid", "vendi mas", "mas vendo", "mejores productos", "estrella", "top")) {
            return Intent.TOP_PRODUCTS;
        }
        if (contiene(texto, "semana") && contiene(texto, "venta", "vendi", "comport")) {
            return Intent.SALES_LAST_7_DAYS;
        }
        if (contiene(texto, "hoy") && contiene(texto, "vend", "venta")) {
            return Intent.SALES_TODAY;
        }
        if (contiene(texto, "mes") && contiene(texto, "vend", "venta")) {
            return Intent.SALES_MONTH;
        }
        return Intent.UNKNOWN;
    }

    /** Periodo mencionado en la pregunta, para las intenciones que lo admiten. */
    public Periodo periodo(String pregunta) {
        String texto = normalizar(pregunta);
        if (contiene(texto, "hoy")) {
            return Periodo.HOY;
        }
        if (contiene(texto, "semana")) {
            return Periodo.SEMANA;
        }
        if (contiene(texto, "mes")) {
            return Periodo.MES;
        }
        return Periodo.TREINTA_DIAS;
    }

    /** Extrae un número ("menos de 5" o "menos de cinco"). Acotado a [1, 1000] para evitar consultas absurdas. */
    public Optional<Integer> extraerNumero(String pregunta) {
        String texto = normalizar(pregunta);
        Matcher coincidencia = DIGITOS.matcher(texto);
        if (coincidencia.find()) {
            return Optional.of(Math.min(Math.max(Integer.parseInt(coincidencia.group(1)), 1), 1000));
        }
        for (String palabra : texto.split("\\s+")) {
            if (NUMEROS_EN_LETRAS.containsKey(palabra)) {
                return Optional.of(NUMEROS_EN_LETRAS.get(palabra));
            }
        }
        return Optional.empty();
    }

    public enum Periodo { HOY, SEMANA, MES, TREINTA_DIAS }

    static String normalizar(String texto) {
        String sinTildes = Normalizer.normalize(texto == null ? "" : texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return sinTildes.toLowerCase().replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
    }

    private boolean contiene(String texto, String... claves) {
        for (String clave : claves) {
            if (texto.contains(clave)) {
                return true;
            }
        }
        return false;
    }
}
