package com.pulso.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulso.support.IntegrationTestBase;
import jakarta.servlet.http.Cookie;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

@DisplayName("Autenticación")
class AuthIntegrationTest extends IntegrationTestBase {

    private static final String RUTA_REFRESH = "/api/v1/auth/refresh";

    @Test
    @DisplayName("registrar negocio crea un ADMIN y devuelve access token + cookie HttpOnly de refresh")
    void registroDevuelveSesion() throws Exception {
        MvcResult resultado = mvc.perform(post("/api/v1/auth/register-business").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("businessName", "Tienda Uno", "fullName", "Ana",
                                "email", "ana-registro@prueba.test", "password", "Clave1234"))))
                .andExpect(status().isCreated()).andReturn();

        JsonNode cuerpo = json.readTree(resultado.getResponse().getContentAsString());
        assertThat(cuerpo.at("/session/user/role").asText()).isEqualTo("ADMIN");
        assertThat(cuerpo.at("/accessToken").asText()).isNotBlank();
        assertThat(cuerpo.has("refreshToken")).as("el refresh token no debe ir en el cuerpo").isFalse();

        String cookie = resultado.getResponse().getHeader("Set-Cookie");
        assertThat(cookie).contains("pulso_refresh=").contains("HttpOnly").contains("SameSite=Strict");
    }

    @Test
    @DisplayName("rechaza contraseñas débiles con 400")
    void contrasenaDebil() throws Exception {
        ejecutar(post("/api/v1/auth/register-business").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("businessName", "X", "fullName", "Y",
                        "email", "debil@prueba.test", "password", "12345678"))), 400);
    }

    @Test
    @DisplayName("no permite registrar dos cuentas con el mismo correo")
    void correoDuplicado() throws Exception {
        Sesion existente = registrarNegocio();
        ejecutar(post("/api/v1/auth/register-business").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("businessName", "Otro", "fullName", "Otro",
                        "email", existente.correo().toUpperCase(), "password", "Clave1234"))), 409);
    }

    @Test
    @DisplayName("login correcto devuelve 200; contraseña incorrecta devuelve 401 con mensaje genérico")
    void login() throws Exception {
        Sesion sesion = registrarNegocio();
        ejecutar(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", sesion.correo(), "password", "Clave1234"))), 200);

        JsonNode error = ejecutar(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", sesion.correo(), "password", "incorrecta1"))), 401);
        JsonNode inexistente = ejecutar(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", "no-existe@prueba.test", "password", "incorrecta1"))), 401);
        // Mismo mensaje exista o no el correo: no se puede averiguar qué correos están registrados.
        assertThat(error.at("/detail").asText()).isEqualTo(inexistente.at("/detail").asText());
    }

    @Test
    @DisplayName("un endpoint protegido sin token o con token falso devuelve 401")
    void sinToken() throws Exception {
        mvc.perform(get("/api/v1/products")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/products").header("Authorization", "Bearer token.falso.aqui"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("bloquea el login tras 5 intentos fallidos (429)")
    void limiteDeIntentos() throws Exception {
        Sesion sesion = registrarNegocio();
        for (int intento = 0; intento < 5; intento++) {
            ejecutar(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of("email", sesion.correo(), "password", "mala-clave1"))), 401);
        }
        // Incluso con la clave correcta, la cuenta queda bloqueada temporalmente.
        ejecutar(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", sesion.correo(), "password", "Clave1234"))), 429);
    }

    @Test
    @DisplayName("el refresh token rota; reutilizar uno viejo revoca TODAS las sesiones")
    void rotacionYDeteccionDeReutilizacion() throws Exception {
        MvcResult registro = mvc.perform(post("/api/v1/auth/register-business").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("businessName", "Rotación", "fullName", "Rita",
                                "email", "rita-rotacion@prueba.test", "password", "Clave1234"))))
                .andExpect(status().isCreated()).andReturn();
        Cookie primera = registro.getResponse().getCookie("pulso_refresh");

        // Primer refresh: válido, entrega un token NUEVO.
        MvcResult renovado = mvc.perform(post(RUTA_REFRESH).cookie(primera)).andExpect(status().isOk()).andReturn();
        Cookie segunda = renovado.getResponse().getCookie("pulso_refresh");
        assertThat(segunda.getValue()).isNotEqualTo(primera.getValue());

        // Reusar el token viejo = posible robo: se rechaza...
        mvc.perform(post(RUTA_REFRESH).cookie(primera)).andExpect(status().isUnauthorized());
        // ...y el token nuevo también queda revocado por precaución.
        mvc.perform(post(RUTA_REFRESH).cookie(segunda)).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("cerrar sesión invalida el refresh token")
    void logout() throws Exception {
        MvcResult registro = mvc.perform(post("/api/v1/auth/register-business").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("businessName", "Salida", "fullName", "Sol",
                                "email", "sol-logout@prueba.test", "password", "Clave1234"))))
                .andExpect(status().isCreated()).andReturn();
        Cookie refresh = registro.getResponse().getCookie("pulso_refresh");

        mvc.perform(post("/api/v1/auth/logout").cookie(refresh)).andExpect(status().isNoContent());
        mvc.perform(post(RUTA_REFRESH).cookie(refresh)).andExpect(status().isUnauthorized());
    }
}
