package com.pulso.common;

import static org.assertj.core.api.Assertions.assertThat;

import com.pulso.common.csv.CsvWriter;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Exportación CSV")
class CsvWriterTest {

    private String generar(Object... fila) {
        return new String(CsvWriter.generar(List.of("Col"), List.of(List.of(fila))), StandardCharsets.UTF_8);
    }

    @Test
    @DisplayName("neutraliza fórmulas de Excel (CSV injection)")
    void neutralizaFormulas() {
        assertThat(generar("=HYPERLINK(\"http://malo\")")).contains("\"'=HYPERLINK(\"\"http://malo\"\")\"");
        assertThat(generar("@SUM(A1)")).contains("'@SUM(A1)");
    }

    @Test
    @DisplayName("los números negativos no se alteran")
    void numerosNegativos() {
        assertThat(generar(new BigDecimal("-1500.00"))).contains("-1500.00").doesNotContain("'-");
    }

    @Test
    @DisplayName("escapa separadores y comillas")
    void escapaSeparadores() {
        assertThat(generar("Leche; entera")).contains("\"Leche; entera\"");
    }
}
