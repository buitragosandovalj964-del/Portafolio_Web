package com.pulso.assistant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulso.support.IntegrationTestBase;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

@DisplayName("PULSO AI · integración")
class AssistantIntegrationTest extends IntegrationTestBase {

    private JsonNode preguntar(Sesion sesion, String pregunta, int esperado) throws Exception {
        return ejecutar(con(post("/api/v1/assistant/ask"), sesion).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("question", pregunta))), esperado);
    }

    @Test
    @DisplayName("responde con los datos REALES del negocio que pregunta")
    void respondeConDatosReales() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "AI-1", 10000, 3);
        vender(admin, producto, 1, 201);

        assertThat(preguntar(admin, "¿Cuánto vendí hoy?", 200).at("/answer").asText()).contains("10.000");
        // Quedan 2 unidades: aparece en "menos de cinco unidades"
        JsonNode stock = preguntar(admin, "¿Qué productos tienen menos de cinco unidades?", 200);
        assertThat(stock.at("/table/rows/0/0").asText()).isEqualTo("Producto AI-1");
    }

    @Test
    @DisplayName("no ve información de otro negocio")
    void aislamiento() throws Exception {
        Sesion negocioA = registrarNegocio();
        Sesion negocioB = registrarNegocio();
        long producto = crearProducto(negocioA, "AI-2", 50000, 2);
        vender(negocioA, producto, 1, 201);

        assertThat(preguntar(negocioB, "¿Cuánto vendí hoy?", 200).at("/answer").asText()).contains("Aún no hay ventas");
        assertThat(preguntar(negocioB, "¿Qué productos tienen menos de cinco unidades?", 200).at("/table").isMissingNode()
                || preguntar(negocioB, "¿Qué productos tienen menos de cinco unidades?", 200).at("/table").isNull()).isTrue();
    }

    @Test
    @DisplayName("el cajero no puede usar el asistente (403)")
    void cajeroNoPuede() throws Exception {
        Sesion admin = registrarNegocio();
        Sesion cajero = crearUsuario(admin, "CASHIER");
        preguntar(cajero, "¿Cuánto vendí hoy?", 403);
    }

    @Test
    @DisplayName("una pregunta fuera de alcance recibe ayuda y no ejecuta nada")
    void preguntaDesconocida() throws Exception {
        Sesion admin = registrarNegocio();
        assertThat(preguntar(admin, "'; DROP TABLE sale; --", 200).at("/answer").asText()).contains("Todavía no entiendo");
        // La tabla de ventas sigue funcionando
        obtener(admin, "/api/v1/sales", 200);
    }

    @Test
    @DisplayName("limita el consumo: la pregunta 21 en 10 minutos recibe 429")
    void limiteDeConsumo() throws Exception {
        Sesion admin = registrarNegocio();
        for (int i = 0; i < 20; i++) {
            preguntar(admin, "¿Cuánto vendí hoy?", 200);
        }
        preguntar(admin, "¿Cuánto vendí hoy?", 429);
    }

    @Test
    @DisplayName("sugiere reabastecer usando el ritmo de venta")
    void reabastecer() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "AI-3", 5000, 4); // mínimo 2: se vende hasta quedar en 2
        vender(admin, producto, 2, 201);

        JsonNode respuesta = preguntar(admin, "¿Qué productos debería reabastecer?", 200);
        assertThat(respuesta.at("/table/rows/0/0").asText()).isEqualTo("Producto AI-3");
        assertThat(respuesta.at("/table/rows/0/3").asText()).contains("días");
    }
}
