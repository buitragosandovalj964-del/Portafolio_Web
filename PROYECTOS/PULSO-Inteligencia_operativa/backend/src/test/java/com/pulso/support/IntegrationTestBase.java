package com.pulso.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * Base de las pruebas de integración: levanta la aplicación completa contra un PostgreSQL REAL
 * (en un contenedor desechable). Así se prueban de verdad las migraciones, los bloqueos y las restricciones.
 * Requiere Docker en ejecución.
 */
@SpringBootTest(properties = "pulso.demo-data.enabled=false")
@AutoConfigureMockMvc
public abstract class IntegrationTestBase {

    /**
     * Contenedor "singleton": se inicia UNA vez y lo comparten todas las clases de prueba
     * (Spring cachea el contexto, así que la URL de la BD no debe cambiar entre clases).
     * Testcontainers lo apaga solo al terminar la JVM.
     */
    static final PostgreSQLContainer<?> BASE_DE_DATOS = new PostgreSQLContainer<>("postgres:16-alpine");

    static {
        BASE_DE_DATOS.start();
    }

    @DynamicPropertySource
    static void propiedadesDeLaBaseDeDatos(DynamicPropertyRegistry registro) {
        registro.add("spring.datasource.url", BASE_DE_DATOS::getJdbcUrl);
        registro.add("spring.datasource.username", BASE_DE_DATOS::getUsername);
        registro.add("spring.datasource.password", BASE_DE_DATOS::getPassword);
    }

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected ObjectMapper json;

    /** Usuario autenticado dentro de un negocio, listo para hacer peticiones. */
    public record Sesion(String token, long businessId, long userId, String correo) {
    }

    protected Sesion registrarNegocio() throws Exception {
        String correo = "admin-" + UUID.randomUUID() + "@prueba.test";
        JsonNode respuesta = ejecutar(post("/api/v1/auth/register-business").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("businessName", "Negocio de prueba", "fullName", "Admin Prueba",
                        "email", correo, "password", "Clave1234"))), 201);
        return new Sesion(respuesta.at("/accessToken").asText(), respuesta.at("/session/business/id").asLong(),
                respuesta.at("/session/user/id").asLong(), correo);
    }

    /** Crea un usuario con el rol indicado dentro del negocio del administrador y devuelve su sesión. */
    protected Sesion crearUsuario(Sesion admin, String rol) throws Exception {
        String correo = rol.toLowerCase() + "-" + UUID.randomUUID() + "@prueba.test";
        ejecutar(con(post("/api/v1/users"), admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("fullName", "Usuario " + rol, "email", correo,
                        "password", "Clave1234", "role", rol))), 201);
        JsonNode login = ejecutar(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", correo, "password", "Clave1234"))), 200);
        return new Sesion(login.at("/accessToken").asText(), admin.businessId(), login.at("/session/user/id").asLong(), correo);
    }

    protected long crearProducto(Sesion sesion, String sku, int precio, int stock) throws Exception {
        JsonNode producto = ejecutar(con(post("/api/v1/products"), sesion).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("sku", sku, "name", "Producto " + sku, "costPrice", precio / 2,
                        "salePrice", precio, "taxRate", 19, "minStock", 2, "initialStock", stock))), 201);
        return producto.at("/id").asLong();
    }

    protected JsonNode vender(Sesion sesion, long productoId, int cantidad, int esperado) throws Exception {
        return ejecutar(con(post("/api/v1/sales"), sesion).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("paymentMethod", "CASH",
                        "items", List.of(Map.of("productId", productoId, "quantity", cantidad))))), esperado);
    }

    protected JsonNode obtener(Sesion sesion, String ruta, int esperado) throws Exception {
        return ejecutar(con(get(ruta), sesion), esperado);
    }

    protected MockHttpServletRequestBuilder con(MockHttpServletRequestBuilder peticion, Sesion sesion) {
        return peticion.header("Authorization", "Bearer " + sesion.token());
    }

    protected JsonNode ejecutar(MockHttpServletRequestBuilder peticion, int estadoEsperado) throws Exception {
        MvcResult resultado = mvc.perform(peticion).andExpect(status().is(estadoEsperado)).andReturn();
        String cuerpo = resultado.getResponse().getContentAsString();
        return cuerpo.isBlank() ? json.createObjectNode() : json.readTree(cuerpo);
    }
}
