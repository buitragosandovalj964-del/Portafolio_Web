package com.pulso.sale;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.sale.dto.CreateSaleRequest;
import com.pulso.sale.service.SaleService;
import com.pulso.support.IntegrationTestBase;
import com.pulso.user.entity.Role;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

@DisplayName("Ventas e inventario (consistencia transaccional)")
class SaleInventoryIntegrationTest extends IntegrationTestBase {

    @Autowired
    private SaleService servicioVentas;

    private int stockDe(Sesion sesion, long productoId) throws Exception {
        return obtener(sesion, "/api/v1/products/" + productoId, 200).at("/stock").asInt();
    }

    private JsonNode movimientosDe(Sesion sesion, long productoId) throws Exception {
        return obtener(sesion, "/api/v1/inventory/movements?productId=" + productoId + "&size=50", 200).at("/content");
    }

    @Test
    @DisplayName("una venta calcula el total en el backend, descuenta stock y deja su movimiento")
    void ventaDescuentaStockYRegistraMovimiento() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "STK-1", 11900, 10); // IVA 19% incluido

        JsonNode venta = vender(admin, producto, 3, 201);

        assertThat(venta.at("/total").decimalValue()).isEqualByComparingTo("35700");
        assertThat(venta.at("/taxAmount").decimalValue()).isEqualByComparingTo("5700");
        assertThat(venta.at("/number").asLong()).isEqualTo(1);
        assertThat(stockDe(admin, producto)).isEqualTo(7);

        JsonNode movimientos = movimientosDe(admin, producto);
        assertThat(movimientos).hasSize(2); // stock inicial + venta
        assertThat(movimientos.get(0).at("/type").asText()).isEqualTo("SALE");
        assertThat(movimientos.get(0).at("/quantityChange").asInt()).isEqualTo(-3);
        assertThat(movimientos.get(0).at("/stockAfter").asInt()).isEqualTo(7);
        assertThat(movimientos.get(0).at("/userName").asText()).isNotBlank();
    }

    @Test
    @DisplayName("stock insuficiente: se rechaza (422) y no queda ni la venta ni cambios de stock")
    void stockInsuficienteHaceRollback() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "STK-2", 5000, 2);

        vender(admin, producto, 3, 422);

        assertThat(stockDe(admin, producto)).isEqualTo(2);
        assertThat(obtener(admin, "/api/v1/sales", 200).at("/totalElements").asInt()).isZero();
        assertThat(movimientosDe(admin, producto)).hasSize(1); // solo el stock inicial
    }

    @Test
    @DisplayName("rollback parcial: si una línea falla, NO se descuenta el stock de las demás")
    void rollbackDeVentaConVariasLineas() throws Exception {
        Sesion admin = registrarNegocio();
        long suficiente = crearProducto(admin, "STK-3A", 5000, 10);
        long escaso = crearProducto(admin, "STK-3B", 5000, 1);

        ejecutar(con(post("/api/v1/sales"), admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("paymentMethod", "CASH", "items", List.of(
                        Map.of("productId", suficiente, "quantity", 4),
                        Map.of("productId", escaso, "quantity", 5))))), 422);

        assertThat(stockDe(admin, suficiente)).isEqualTo(10);
        assertThat(stockDe(admin, escaso)).isEqualTo(1);
    }

    @Test
    @DisplayName("anular una venta devuelve el stock con su movimiento y no se puede anular dos veces")
    void anulacion() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "STK-4", 4000, 10);
        long ventaId = vender(admin, producto, 4, 201).at("/id").asLong();
        assertThat(stockDe(admin, producto)).isEqualTo(6);

        JsonNode anulada = ejecutar(con(post("/api/v1/sales/" + ventaId + "/cancel"), admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("reason", "Cliente se arrepintió"))), 200);

        assertThat(anulada.at("/status").asText()).isEqualTo("CANCELLED");
        assertThat(stockDe(admin, producto)).isEqualTo(10);
        assertThat(movimientosDe(admin, producto).get(0).at("/type").asText()).isEqualTo("SALE_CANCEL");

        ejecutar(con(post("/api/v1/sales/" + ventaId + "/cancel"), admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("reason", "otra vez"))), 422);
        assertThat(stockDe(admin, producto)).isEqualTo(10); // no se devolvió dos veces
    }

    @Test
    @DisplayName("el cajero no puede anular ventas (403)")
    void cajeroNoAnula() throws Exception {
        Sesion admin = registrarNegocio();
        Sesion cajero = crearUsuario(admin, "CASHIER");
        long producto = crearProducto(admin, "STK-5", 4000, 10);
        long ventaId = vender(cajero, producto, 1, 201).at("/id").asLong();

        ejecutar(con(post("/api/v1/sales/" + ventaId + "/cancel"), cajero).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("reason", "x"))), 403);
    }

    @Test
    @DisplayName("el cajero no puede aplicar más de 10% de descuento")
    void descuentoDelCajero() throws Exception {
        Sesion admin = registrarNegocio();
        Sesion cajero = crearUsuario(admin, "CASHIER");
        long producto = crearProducto(admin, "STK-6", 10000, 10);

        ejecutar(con(post("/api/v1/sales"), cajero).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("paymentMethod", "CASH", "discount", 2000,
                        "items", List.of(Map.of("productId", producto, "quantity", 1))))), 422);
        JsonNode valida = ejecutar(con(post("/api/v1/sales"), cajero).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("paymentMethod", "CASH", "discount", 1000,
                        "items", List.of(Map.of("productId", producto, "quantity", 1))))), 201);
        assertThat(valida.at("/total").decimalValue()).isEqualByComparingTo("9000");
    }

    @Test
    @DisplayName("los ajustes y salidas exigen motivo y generan movimiento; el stock nunca queda negativo")
    void movimientosManuales() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "STK-7", 4000, 10);

        // Salida sin motivo: rechazada
        ejecutar(con(post("/api/v1/inventory/movements"), admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("productId", producto, "type", "EXIT", "quantity", 2))), 422);
        // Salida mayor al stock: rechazada
        ejecutar(con(post("/api/v1/inventory/movements"), admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("productId", producto, "type", "EXIT", "quantity", 99,
                        "reason", "merma"))), 422);
        // Ajuste por conteo físico: el sistema calcula la diferencia
        JsonNode ajuste = ejecutar(con(post("/api/v1/inventory/movements"), admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("productId", producto, "type", "ADJUSTMENT", "newStock", 7,
                        "reason", "Conteo físico"))), 201);

        assertThat(ajuste.at("/quantityChange").asInt()).isEqualTo(-3);
        assertThat(stockDe(admin, producto)).isEqualTo(7);
    }

    @Test
    @DisplayName("CONCURRENCIA: 8 ventas simultáneas con solo 5 unidades -> exactamente 5 se confirman y el stock queda en 0")
    void ventasSimultaneasNoVendenDeMas() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "CON-1", 3000, 5);
        AuthenticatedUser actor = new AuthenticatedUser(admin.userId(), admin.businessId(), Role.ADMIN);

        int hilos = 8;
        ExecutorService ejecutor = Executors.newFixedThreadPool(hilos);
        CountDownLatch salida = new CountDownLatch(1); // todos arrancan a la vez
        List<Future<Boolean>> resultados = new ArrayList<>();
        for (int i = 0; i < hilos; i++) {
            Callable<Boolean> venta = () -> {
                salida.await();
                try {
                    servicioVentas.crear(actor, new CreateSaleRequest(null, com.pulso.common.entity.PaymentMethod.CASH,
                            null, List.of(new CreateSaleRequest.Item(producto, 1))));
                    return true;
                } catch (RuntimeException rechazada) {
                    return false;
                }
            };
            resultados.add(ejecutor.submit(venta));
        }
        salida.countDown();
        long exitosas = 0;
        for (Future<Boolean> resultado : resultados) {
            if (resultado.get()) {
                exitosas++;
            }
        }
        ejecutor.shutdown();

        assertThat(exitosas).isEqualTo(5);
        assertThat(stockDe(admin, producto)).isZero();
        assertThat(obtener(admin, "/api/v1/sales", 200).at("/totalElements").asInt()).isEqualTo(5);
        // El libro de movimientos cuadra: stock inicial (+5) y cinco ventas (-1 c/u) = 0
        int suma = 0;
        for (JsonNode movimiento : movimientosDe(admin, producto)) {
            suma += movimiento.at("/quantityChange").asInt();
        }
        assertThat(suma).isZero();
    }

    @Test
    @DisplayName("los números de venta son consecutivos y sin repetirse por negocio")
    void consecutivoDeVentas() throws Exception {
        Sesion admin = registrarNegocio();
        long producto = crearProducto(admin, "NUM-1", 1000, 50);
        long primera = vender(admin, producto, 1, 201).at("/number").asLong();
        long segunda = vender(admin, producto, 1, 201).at("/number").asLong();
        long tercera = vender(admin, producto, 1, 201).at("/number").asLong();
        assertThat(List.of(primera, segunda, tercera)).containsExactly(1L, 2L, 3L);
    }
}
