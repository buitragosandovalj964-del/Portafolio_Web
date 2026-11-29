package com.pulso.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulso.support.IntegrationTestBase;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

@DisplayName("Roles y aislamiento entre negocios")
class RolesAndTenantIntegrationTest extends IntegrationTestBase {

    private Map<String, Object> cuerpoProducto(String sku) {
        return Map.of("sku", sku, "name", "Producto " + sku, "costPrice", 1000, "salePrice", 2000,
                "taxRate", 19, "minStock", 1);
    }

    @Test
    @DisplayName("CASHIER no puede crear productos, gestionar usuarios ni ver el dashboard (403)")
    void cajeroLimitado() throws Exception {
        Sesion admin = registrarNegocio();
        Sesion cajero = crearUsuario(admin, "CASHIER");

        ejecutar(con(post("/api/v1/products"), cajero).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(cuerpoProducto("CAJ-1"))), 403);
        obtener(cajero, "/api/v1/users", 403);
        obtener(cajero, "/api/v1/dashboard?from=2026-01-01&to=2026-01-31", 403);
        obtener(cajero, "/api/v1/suppliers", 403);
        obtener(cajero, "/api/v1/expenses", 403);
        // Lo que sí puede: consultar productos y clientes.
        obtener(cajero, "/api/v1/products", 200);
        obtener(cajero, "/api/v1/customers", 200);
    }

    @Test
    @DisplayName("MANAGER gestiona productos y consulta reportes, pero no administra usuarios ni configuración")
    void gerente() throws Exception {
        Sesion admin = registrarNegocio();
        Sesion gerente = crearUsuario(admin, "MANAGER");

        ejecutar(con(post("/api/v1/products"), gerente).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(cuerpoProducto("GER-1"))), 201);
        obtener(gerente, "/api/v1/dashboard?from=2026-01-01&to=2026-01-31", 200);
        obtener(gerente, "/api/v1/users", 403);
        ejecutar(con(put("/api/v1/business"), gerente).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("name", "Hackeado"))), 403);
    }

    @Test
    @DisplayName("un usuario no puede ver ni modificar productos de OTRO negocio (404)")
    void aislamientoDeProductos() throws Exception {
        Sesion negocioA = registrarNegocio();
        Sesion negocioB = registrarNegocio();
        long productoDeA = crearProducto(negocioA, "AIS-1", 3000, 10);

        obtener(negocioB, "/api/v1/products/" + productoDeA, 404);
        ejecutar(con(put("/api/v1/products/" + productoDeA), negocioB).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(cuerpoProducto("AIS-1"))), 404);

        JsonNode listadoDeB = obtener(negocioB, "/api/v1/products", 200);
        assertThat(listadoDeB.at("/totalElements").asInt()).isZero();
    }

    @Test
    @DisplayName("no se puede vender un producto de otro negocio aunque se conozca su id")
    void aislamientoEnVentas() throws Exception {
        Sesion negocioA = registrarNegocio();
        Sesion negocioB = registrarNegocio();
        long productoDeA = crearProducto(negocioA, "AIS-2", 3000, 10);

        vender(negocioB, productoDeA, 1, 404);
        // El stock del negocio A no se tocó.
        assertThat(obtener(negocioA, "/api/v1/products/" + productoDeA, 200).at("/stock").asInt()).isEqualTo(10);
    }

    @Test
    @DisplayName("un administrador no puede tocar usuarios de otro negocio")
    void aislamientoDeUsuarios() throws Exception {
        Sesion negocioA = registrarNegocio();
        Sesion negocioB = registrarNegocio();

        ejecutar(con(put("/api/v1/users/" + negocioA.userId()), negocioB).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("fullName", "X", "role", "CASHIER", "active", false))), 404);
        JsonNode usuariosDeB = obtener(negocioB, "/api/v1/users", 200);
        assertThat(usuariosDeB).hasSize(1);
    }

    @Test
    @DisplayName("el dashboard de un negocio no incluye ventas de otro")
    void aislamientoDelDashboard() throws Exception {
        Sesion negocioA = registrarNegocio();
        Sesion negocioB = registrarNegocio();
        long producto = crearProducto(negocioA, "AIS-3", 10000, 10);
        vender(negocioA, producto, 2, 201);

        String hoy = java.time.LocalDate.now(java.time.ZoneId.of("America/Bogota")).toString();
        JsonNode tableroA = obtener(negocioA, "/api/v1/dashboard?from=" + hoy + "&to=" + hoy, 200);
        JsonNode tableroB = obtener(negocioB, "/api/v1/dashboard?from=" + hoy + "&to=" + hoy, 200);

        assertThat(tableroA.at("/summary/transactions").asInt()).isEqualTo(1);
        assertThat(tableroA.at("/summary/totalSales").decimalValue()).isEqualByComparingTo("20000");
        assertThat(tableroB.at("/summary/transactions").asInt()).isZero();
        assertThat(tableroB.at("/summary/totalSales").decimalValue()).isEqualByComparingTo("0");
    }

    @Test
    @DisplayName("el cajero solo ve sus propias ventas")
    void cajeroSoloVeSusVentas() throws Exception {
        Sesion admin = registrarNegocio();
        Sesion cajero = crearUsuario(admin, "CASHIER");
        long producto = crearProducto(admin, "VEN-1", 5000, 20);

        JsonNode ventaDelAdmin = vender(admin, producto, 1, 201);
        vender(cajero, producto, 1, 201);

        JsonNode visibleParaCajero = obtener(cajero, "/api/v1/sales", 200);
        assertThat(visibleParaCajero.at("/totalElements").asInt()).isEqualTo(1);
        obtener(cajero, "/api/v1/sales/" + ventaDelAdmin.at("/id").asLong(), 404);
        // El admin ve las dos.
        assertThat(obtener(admin, "/api/v1/sales", 200).at("/totalElements").asInt()).isEqualTo(2);
    }

    @Test
    @DisplayName("la solicitud de venta ignora precios o totales enviados por el cliente")
    void elClienteNoDefinePrecios() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "PRE-1", 8000, 5);

        JsonNode venta = ejecutar(con(post("/api/v1/sales"), admin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"paymentMethod\":\"CASH\",\"total\":1,\"subtotal\":1,\"unitPrice\":1,"
                        + "\"items\":[{\"productId\":" + producto + ",\"quantity\":2,\"unitPrice\":1}]}"), 201);

        assertThat(venta.at("/total").decimalValue()).isEqualByComparingTo("16000");
    }
}
