package com.pulso.common.csv;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Genera CSV listo para abrir en Excel (UTF-8 con BOM, separador punto y coma como en configuración regional colombiana).
 * Protege contra "CSV injection": una celda que empiece por = + - @ podría ejecutarse como fórmula en Excel.
 */
public final class CsvWriter {

    private static final String SEPARADOR = ";";
    private static final String BOM = "﻿";

    private CsvWriter() {
    }

    public static byte[] generar(List<String> encabezados, List<List<Object>> filas) {
        StringBuilder texto = new StringBuilder(BOM);
        texto.append(String.join(SEPARADOR, encabezados)).append("\r\n");
        for (List<Object> fila : filas) {
            texto.append(fila.stream().map(CsvWriter::celda).collect(Collectors.joining(SEPARADOR))).append("\r\n");
        }
        return texto.toString().getBytes(StandardCharsets.UTF_8);
    }

    static String celda(Object valor) {
        if (valor == null) {
            return "";
        }
        String texto = valor.toString();
        if (!texto.isEmpty() && "=+-@\t\r".indexOf(texto.charAt(0)) >= 0 && !(valor instanceof Number)) {
            texto = "'" + texto;
        }
        if (texto.contains(SEPARADOR) || texto.contains("\"") || texto.contains("\n") || texto.contains("\r")) {
            texto = "\"" + texto.replace("\"", "\"\"") + "\"";
        }
        return texto;
    }
}
