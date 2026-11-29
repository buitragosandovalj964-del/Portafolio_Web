package com.pulso.assistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class AssistantDtos {

    private AssistantDtos() {
    }

    public record AskRequest(
            @NotBlank(message = "Escribe una pregunta") @Size(max = 300, message = "La pregunta es demasiado larga") String question) {
    }

    /** Tabla opcional que acompaña la respuesta de texto. */
    public record Table(List<String> columns, List<List<String>> rows) {
    }

    public record AskResponse(String answer, Table table) {

        public static AskResponse solo(String texto) {
            return new AskResponse(texto, null);
        }
    }
}
