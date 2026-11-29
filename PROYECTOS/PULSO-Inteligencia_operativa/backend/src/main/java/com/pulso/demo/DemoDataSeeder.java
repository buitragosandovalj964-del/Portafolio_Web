package com.pulso.demo;

import com.pulso.business.entity.Business;
import com.pulso.business.repository.BusinessRepository;
import com.pulso.category.dto.CategoryRequest;
import com.pulso.category.service.CategoryService;
import com.pulso.common.entity.PaymentMethod;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.customer.dto.CustomerRequest;
import com.pulso.customer.dto.CustomerResponse;
import com.pulso.customer.service.CustomerService;
import com.pulso.config.AppProperties;
import com.pulso.expense.dto.ExpenseRequest;
import com.pulso.expense.entity.ExpenseCategory;
import com.pulso.expense.entity.ExpenseStatus;
import com.pulso.expense.service.ExpenseService;
import com.pulso.inventory.dto.MovementRequest;
import com.pulso.inventory.entity.MovementType;
import com.pulso.inventory.service.InventoryService;
import com.pulso.product.dto.ProductRequest;
import com.pulso.product.dto.ProductResponse;
import com.pulso.product.service.ProductService;
import com.pulso.sale.dto.CreateSaleRequest;
import com.pulso.sale.dto.SaleResponse;
import com.pulso.sale.service.SaleService;
import com.pulso.supplier.dto.SupplierRequest;
import com.pulso.supplier.dto.SupplierResponse;
import com.pulso.supplier.service.SupplierService;
import com.pulso.user.entity.Role;
import com.pulso.user.entity.User;
import com.pulso.user.repository.UserRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Carga un negocio de DEMOSTRACIÓN con ~60 días de historia.
 *
 * ⚠ TODOS estos datos son ficticios y están marcados como tales (el nombre del negocio lo dice).
 * Solo se ejecuta si PULSO_DEMO_DATA=true. Es idempotente: si ya existe, no hace nada.
 *
 * Las ventas, entradas y ajustes se crean con los SERVICIOS REALES (no con SQL directo), por lo que
 * el stock, los movimientos y los totales son consistentes. Solo se retrasan las fechas hacia atrás.
 */
@Component
@ConditionalOnProperty(name = "pulso.demo-data.enabled", havingValue = "true")
public class DemoDataSeeder implements ApplicationRunner {

    private static final Logger registro = LoggerFactory.getLogger(DemoDataSeeder.class);

    static final String CORREO_ADMIN = "admin@pulso.demo";
    static final String CORREO_GERENTE = "gerente@pulso.demo";
    static final String CORREO_CAJERO = "cajero@pulso.demo";
    static final String CONTRASENA_DEMO = "Demo1234";

    private record ProductoDemo(String sku, String nombre, String categoria, int costo, int precio, int iva, int minimo) {
    }

    private final BusinessRepository negocios;
    private final UserRepository usuarios;
    private final PasswordEncoder codificador;
    private final CategoryService categorias;
    private final ProductService productos;
    private final InventoryService inventario;
    private final SaleService ventas;
    private final CustomerService clientes;
    private final SupplierService proveedores;
    private final ExpenseService gastos;
    private final JdbcClient jdbc;
    private final AppProperties.Negocio configuracionNegocio;
    private final AppProperties.DemoData configuracionDemo;
    private final int dias;

    public DemoDataSeeder(BusinessRepository negocios, UserRepository usuarios, PasswordEncoder codificador,
                          CategoryService categorias, ProductService productos, InventoryService inventario,
                          SaleService ventas, CustomerService clientes, SupplierService proveedores,
                          ExpenseService gastos, JdbcClient jdbc, AppProperties.Negocio configuracionNegocio,
                          AppProperties.DemoData configuracionDemo) {
        this.negocios = negocios;
        this.usuarios = usuarios;
        this.codificador = codificador;
        this.categorias = categorias;
        this.productos = productos;
        this.inventario = inventario;
        this.ventas = ventas;
        this.clientes = clientes;
        this.proveedores = proveedores;
        this.gastos = gastos;
        this.jdbc = jdbc;
        this.configuracionNegocio = configuracionNegocio;
        this.configuracionDemo = configuracionDemo;
        this.dias = Math.max(configuracionDemo.days(), 7);
    }

    /**
     * La carga corre en un hilo aparte y de baja prioridad: así la aplicación termina de arrancar y responde a los
     * chequeos de salud de la plataforma (en planes gratuitos con poca CPU, cargar cientos de ventas dejaba la app
     * sin responder y el despliegue fallaba por tiempo de espera).
     */
    @Override
    public void run(ApplicationArguments argumentos) {
        Thread hilo = new Thread(this::cargarEnSegundoPlano, "carga-datos-demo");
        hilo.setDaemon(true);
        hilo.setPriority(Thread.MIN_PRIORITY);
        hilo.start();
    }

    private void cargarEnSegundoPlano() {
        try {
            if (configuracionDemo.startDelaySeconds() > 0) {
                Thread.sleep(configuracionDemo.startDelaySeconds() * 1000L);
            }
            cargar();
        } catch (InterruptedException interrupcion) {
            Thread.currentThread().interrupt();
        } catch (RuntimeException error) {
            registro.error("No se pudieron cargar los datos de demostración", error);
        }
    }

    private void cargar() {
        if (usuarios.existsByEmailIgnoreCase(CORREO_ADMIN)) {
            if (cargaCompleta()) {
                registro.info("Datos de demostración ya cargados; no se repite.");
                return;
            }
            // Una carga anterior se interrumpió (ej: la plataforma apagó la app a mitad): se rehace desde cero.
            registro.warn("Datos de demostración incompletos; se reconstruyen.");
            borrarNegocioDemo();
        }
        registro.warn("Cargando datos de DEMOSTRACIÓN (ficticios)...");
        Random azar = new Random(42); // semilla fija: la demo siempre se ve igual
        ZoneId zona = configuracionNegocio.timezone();

        Business negocio = new Business();
        negocio.setName("Minimercado La Esquina (DATOS DE DEMOSTRACIÓN)");
        negocio.setPhone("3000000000");
        negocio.setAddress("Dirección ficticia - Bogotá");
        negocios.save(negocio);
        Long businessId = negocio.getId();

        AuthenticatedUser admin = crearUsuario(businessId, "Laura Gómez (demo)", CORREO_ADMIN, Role.ADMIN);
        AuthenticatedUser gerente = crearUsuario(businessId, "Carlos Pérez (demo)", CORREO_GERENTE, Role.MANAGER);
        AuthenticatedUser cajero = crearUsuario(businessId, "Marta Ruiz (demo)", CORREO_CAJERO, Role.CASHIER);

        List<ProductResponse> catalogo = crearCatalogo(admin);
        List<SupplierResponse> listaProveedores = crearProveedores(businessId);
        List<CustomerResponse> listaClientes = crearClientes(businessId);

        Instant inicio = LocalDate.now(zona).minusDays(dias).atStartOfDay(zona).toInstant();
        jdbc.sql("UPDATE inventory_movement SET created_at = :inicio WHERE business_id = :negocio")
                .param("inicio", java.sql.Timestamp.from(inicio)).param("negocio", businessId).update();

        simularVentas(azar, zona, catalogo, listaClientes, List.of(admin, gerente, cajero, cajero, cajero), businessId);
        simularReabastecimientos(azar, zona, gerente, catalogo, listaProveedores, businessId);
        simularAnulaciones(gerente, businessId);
        dejarAlgunosProductosConStockBajo(admin, catalogo);
        crearGastos(admin, zona);

        registro.warn("Datos de demostración listos. Usuarios: {} / {} / {} (contraseña: {})",
                CORREO_ADMIN, CORREO_GERENTE, CORREO_CAJERO, CONTRASENA_DEMO);
    }

    /** Los gastos son el ÚLTIMO paso de la carga: si existen, la carga terminó. */
    private boolean cargaCompleta() {
        Long gastosDemo = jdbc.sql("SELECT count(*) FROM expense e JOIN app_user u ON u.business_id = e.business_id "
                        + "WHERE lower(u.email) = :correo AND e.description LIKE '%(demo)%'")
                .param("correo", CORREO_ADMIN).query(Long.class).single();
        return gastosDemo > 0;
    }

    /** Borra TODO lo del negocio demo (en orden de dependencias). Solo afecta al negocio de demostración. */
    private void borrarNegocioDemo() {
        Long negocioId = jdbc.sql("SELECT business_id FROM app_user WHERE lower(email) = :correo")
                .param("correo", CORREO_ADMIN).query(Long.class).single();
        List<String> sentencias = List.of(
                "DELETE FROM audit_log WHERE business_id = :n",
                "DELETE FROM inventory_movement WHERE business_id = :n",
                "DELETE FROM sale_item WHERE sale_id IN (SELECT id FROM sale WHERE business_id = :n)",
                "DELETE FROM sale WHERE business_id = :n",
                "DELETE FROM expense WHERE business_id = :n",
                "DELETE FROM customer WHERE business_id = :n",
                "DELETE FROM supplier WHERE business_id = :n",
                "DELETE FROM product WHERE business_id = :n",
                "DELETE FROM category WHERE business_id = :n",
                "DELETE FROM refresh_token WHERE user_id IN (SELECT id FROM app_user WHERE business_id = :n)",
                "DELETE FROM app_user WHERE business_id = :n",
                "DELETE FROM business WHERE id = :n");
        sentencias.forEach(sql -> jdbc.sql(sql).param("n", negocioId).update());
    }

    private AuthenticatedUser crearUsuario(Long businessId, String nombre, String correo, Role rol) {
        User usuario = new User();
        usuario.setBusinessId(businessId);
        usuario.setFullName(nombre);
        usuario.setEmail(correo);
        usuario.setPasswordHash(codificador.encode(CONTRASENA_DEMO));
        usuario.setRole(rol);
        usuarios.save(usuario);
        return new AuthenticatedUser(usuario.getId(), businessId, rol);
    }

    private List<ProductResponse> crearCatalogo(AuthenticatedUser admin) {
        List<ProductoDemo> definiciones = List.of(
                new ProductoDemo("BEB-001", "Agua Cristal 600ml", "Bebidas", 700, 1500, 19, 24),
                new ProductoDemo("BEB-002", "Coca-Cola 1.5L", "Bebidas", 3800, 5500, 19, 12),
                new ProductoDemo("BEB-003", "Jugo Hit 1L", "Bebidas", 2500, 3800, 19, 12),
                new ProductoDemo("BEB-004", "Cerveza Águila 330ml", "Bebidas", 1900, 2800, 19, 24),
                new ProductoDemo("BEB-005", "Té Hatsu 500ml", "Bebidas", 1800, 3000, 19, 12),
                new ProductoDemo("BEB-006", "Energizante Vive100", "Bebidas", 2800, 4500, 19, 10),
                new ProductoDemo("LAC-001", "Leche entera 1L", "Lácteos", 3200, 4200, 0, 20),
                new ProductoDemo("LAC-002", "Yogurt 1L", "Lácteos", 4500, 6200, 19, 10),
                new ProductoDemo("LAC-003", "Queso campesino 500g", "Lácteos", 7500, 10500, 0, 6),
                new ProductoDemo("LAC-004", "Huevos x12", "Lácteos", 9500, 12500, 0, 10),
                new ProductoDemo("LAC-005", "Mantequilla 250g", "Lácteos", 5600, 7500, 19, 6),
                new ProductoDemo("ASE-001", "Jabón de barra", "Aseo", 1800, 2800, 19, 15),
                new ProductoDemo("ASE-002", "Detergente 1kg", "Aseo", 8200, 11500, 19, 8),
                new ProductoDemo("ASE-003", "Papel higiénico x4", "Aseo", 6200, 8900, 19, 12),
                new ProductoDemo("ASE-004", "Cloro 1L", "Aseo", 2800, 4200, 19, 8),
                new ProductoDemo("ASE-005", "Crema dental 90g", "Aseo", 4200, 6500, 19, 8),
                new ProductoDemo("SNK-001", "Papas pollo 105g", "Snacks", 2900, 4200, 19, 15),
                new ProductoDemo("SNK-002", "Chocolatina", "Snacks", 900, 1500, 19, 30),
                new ProductoDemo("SNK-003", "Galletas de vainilla", "Snacks", 1500, 2300, 19, 20),
                new ProductoDemo("SNK-004", "Chicles x5", "Snacks", 900, 1500, 19, 30),
                new ProductoDemo("SNK-005", "Maní con sal", "Snacks", 1200, 2000, 19, 20),
                new ProductoDemo("SNK-006", "Barra de cereal", "Snacks", 1400, 2200, 19, 15),
                new ProductoDemo("DES-001", "Arroz 1kg", "Despensa", 3600, 4800, 0, 25),
                new ProductoDemo("DES-002", "Frijol cargamanto 500g", "Despensa", 5200, 7200, 0, 10),
                new ProductoDemo("DES-003", "Aceite 1L", "Despensa", 9800, 13500, 19, 10),
                new ProductoDemo("DES-004", "Azúcar 1kg", "Despensa", 3800, 5000, 0, 20),
                new ProductoDemo("DES-005", "Sal 500g", "Despensa", 1100, 1700, 0, 12),
                new ProductoDemo("DES-006", "Pasta espagueti 500g", "Despensa", 2600, 3700, 0, 15),
                new ProductoDemo("DES-007", "Lentejas 500g", "Despensa", 3000, 4400, 0, 8),
                new ProductoDemo("DES-008", "Atún en lata", "Despensa", 4900, 6800, 19, 10),
                new ProductoDemo("DES-009", "Panela 500g", "Despensa", 2500, 3600, 0, 10),
                new ProductoDemo("DES-010", "Café molido 250g", "Despensa", 6800, 9200, 19, 10),
                new ProductoDemo("DES-011", "Pan tajado", "Despensa", 4800, 6500, 0, 10),
                new ProductoDemo("PAP-001", "Cuaderno cuadriculado", "Papelería", 2400, 4000, 19, 10),
                new ProductoDemo("PAP-002", "Lapicero negro", "Papelería", 500, 1000, 19, 30));

        var idsDeCategoria = new java.util.HashMap<String, Long>();
        definiciones.stream().map(ProductoDemo::categoria).distinct().forEach(nombre ->
                idsDeCategoria.put(nombre,
                        categorias.crear(admin.businessId(), new CategoryRequest(nombre, null)).id()));

        List<ProductResponse> creados = new ArrayList<>();
        for (ProductoDemo definicion : definiciones) {
            creados.add(productos.crear(admin, new ProductRequest(definicion.sku(), definicion.nombre(), null, null,
                    null, "unidad", idsDeCategoria.get(definicion.categoria()),
                    BigDecimal.valueOf(definicion.costo()), BigDecimal.valueOf(definicion.precio()),
                    BigDecimal.valueOf(definicion.iva()), definicion.minimo(), 1800)));
        }
        return creados;
    }

    private List<SupplierResponse> crearProveedores(Long businessId) {
        return List.of(
                proveedores.crear(businessId, new SupplierRequest("Distribuidora Andina (demo)", "900000001-1",
                        "Andrés Mora", "3010000001", "andina@ejemplo.test", "Zona industrial ficticia")),
                proveedores.crear(businessId, new SupplierRequest("Lácteos del Valle (demo)", "900000002-2",
                        "Sandra Díaz", "3010000002", "lacteos@ejemplo.test", null)),
                proveedores.crear(businessId, new SupplierRequest("Aseo y Hogar S.A.S. (demo)", "900000003-3",
                        "Jorge Ríos", "3010000003", null, null)),
                proveedores.crear(businessId, new SupplierRequest("Papelería Mayorista (demo)", null,
                        "Paola Vega", "3010000004", null, null)));
    }

    private List<CustomerResponse> crearClientes(Long businessId) {
        String[] nombres = {"Camila Torres", "Juan Herrera", "Doña Rosa", "Pedro Castillo", "Luisa Fernández",
                "Andrés Salcedo", "Marcela Ortiz", "Tienda El Vecino"};
        List<CustomerResponse> lista = new ArrayList<>();
        for (int indice = 0; indice < nombres.length; indice++) {
            lista.add(clientes.crear(businessId, new CustomerRequest(nombres[indice] + " (demo)",
                    "320000000" + indice, null, null)));
        }
        return lista;
    }

    private void simularVentas(Random azar, ZoneId zona, List<ProductResponse> catalogo,
                               List<CustomerResponse> listaClientes, List<AuthenticatedUser> vendedores, Long businessId) {
        LocalDate hoy = LocalDate.now(zona);
        PaymentMethod[] metodos = {PaymentMethod.CASH, PaymentMethod.CASH, PaymentMethod.CASH, PaymentMethod.TRANSFER,
                PaymentMethod.TRANSFER, PaymentMethod.CARD, PaymentMethod.OTHER};

        for (int atras = dias - 1; atras >= 0; atras--) {
            LocalDate dia = hoy.minusDays(atras);
            boolean finDeSemana = dia.getDayOfWeek().getValue() >= 5;
            int cantidadVentas = (finDeSemana ? 14 : 8) + azar.nextInt(7) + (dias - atras) / 12;

            ZonedDateTime comienzoDia = dia.atStartOfDay(zona);
            long segundosDisponibles = atras == 0
                    ? Math.max(1800, java.time.Duration.between(comienzoDia.toInstant(), Instant.now()).toSeconds())
                    : 13 * 3600L;
            long desplazamiento = atras == 0 ? 0 : 7 * 3600L;

            List<Long> horas = new ArrayList<>();
            for (int i = 0; i < cantidadVentas; i++) {
                horas.add(desplazamiento + (long) (azar.nextDouble() * (segundosDisponibles - 60)));
            }
            Collections.sort(horas); // el consecutivo de ventas debe crecer junto con la hora

            for (long segundoDelDia : horas) {
                AuthenticatedUser vendedor = vendedores.get(azar.nextInt(vendedores.size()));
                List<CreateSaleRequest.Item> lineas = new ArrayList<>();
                int cantidadLineas = 1 + azar.nextInt(5);
                for (int i = 0; i < cantidadLineas; i++) {
                    // Raíz cuadrada del azar: los primeros productos del catálogo se venden más (efecto "más vendidos").
                    int indice = (int) (Math.pow(azar.nextDouble(), 1.7) * catalogo.size());
                    lineas.add(new CreateSaleRequest.Item(catalogo.get(indice).id(), 1 + azar.nextInt(4)));
                }
                Long clienteId = azar.nextInt(4) == 0 ? listaClientes.get(azar.nextInt(listaClientes.size())).id() : null;
                SaleResponse venta = ventas.crear(vendedor, new CreateSaleRequest(clienteId,
                        metodos[azar.nextInt(metodos.length)], null, lineas));

                Instant momento = comienzoDia.toInstant().plusSeconds(segundoDelDia);
                moverFechaDeVenta(venta.id(), momento);
            }
        }
        registro.info("Ventas de demostración creadas para {} días", dias);
    }

    private void simularReabastecimientos(Random azar, ZoneId zona, AuthenticatedUser gerente,
                                          List<ProductResponse> catalogo, List<SupplierResponse> proveedoresDemo,
                                          Long businessId) {
        for (int semana = 1; semana <= 6; semana++) {
            ProductResponse producto = catalogo.get(azar.nextInt(catalogo.size()));
            SupplierResponse proveedor = proveedoresDemo.get(azar.nextInt(proveedoresDemo.size()));
            var movimiento = inventario.registrarManual(gerente, new MovementRequest(producto.id(),
                    MovementType.ENTRY, 40 + azar.nextInt(60), null, "Pedido semanal (demo)", proveedor.id()));
            Instant momento = LocalDate.now(zona).minusDays(semana * 9L).atTime(LocalTime.of(9, 30)).atZone(zona).toInstant();
            jdbc.sql("UPDATE inventory_movement SET created_at = :momento WHERE id = :id")
                    .param("momento", java.sql.Timestamp.from(momento)).param("id", movimiento.id()).update();
        }
    }

    private void simularAnulaciones(AuthenticatedUser gerente, Long businessId) {
        List<Long> ids = jdbc.sql("SELECT id FROM sale WHERE business_id = :negocio AND status = 'COMPLETED' "
                        + "ORDER BY created_at DESC OFFSET 5 LIMIT 2")
                .param("negocio", businessId).query(Long.class).list();
        ids.forEach(id -> ventas.anular(gerente, id, "Error de digitación del cajero (demo)"));
    }

    private void dejarAlgunosProductosConStockBajo(AuthenticatedUser admin, List<ProductResponse> catalogo) {
        // Simula un conteo físico que encontró poco stock en algunos productos, para que las alertas se vean.
        int[] indices = {1, 6, 9, 15, 21};
        int[] existencias = {4, 3, 2, 5, 0};
        for (int i = 0; i < indices.length; i++) {
            ProductResponse producto = catalogo.get(indices[i]);
            inventario.registrarManual(admin, new MovementRequest(producto.id(), MovementType.ADJUSTMENT, null,
                    existencias[i], "Conteo físico (demo)", null));
        }
    }

    private void crearGastos(AuthenticatedUser admin, ZoneId zona) {
        LocalDate hoy = LocalDate.now(zona);
        for (int mes = 0; mes < 2; mes++) {
            LocalDate base = hoy.minusMonths(mes).withDayOfMonth(1);
            if (base.isAfter(hoy)) {
                continue;
            }
            gastos.crear(admin, gasto(ExpenseCategory.RENT, "Arriendo del local (demo)", 1800000, base.plusDays(1), PaymentMethod.TRANSFER));
            gastos.crear(admin, gasto(ExpenseCategory.UTILITIES, "Servicios públicos (demo)", 320000, base.plusDays(4), PaymentMethod.TRANSFER));
            gastos.crear(admin, gasto(ExpenseCategory.PAYROLL, "Pago de empleados (demo)", 1500000, base.plusDays(2), PaymentMethod.CASH));
            gastos.crear(admin, gasto(ExpenseCategory.TRANSPORT, "Fletes de mercancía (demo)", 150000, base.plusDays(8), PaymentMethod.CASH));
        }
        gastos.crear(admin, gasto(ExpenseCategory.MAINTENANCE, "Reparación de nevera (demo)", 220000, hoy.minusDays(6), PaymentMethod.CASH));
        gastos.crear(admin, new ExpenseRequest(ExpenseCategory.UTILITIES, "Internet (demo)", new BigDecimal("89900"),
                hoy.minusDays(2), hoy.plusDays(3), ExpenseStatus.PENDING, PaymentMethod.TRANSFER, "Vence pronto"));
        gastos.crear(admin, new ExpenseRequest(ExpenseCategory.PURCHASES, "Factura proveedor lácteos (demo)",
                new BigDecimal("640000"), hoy.minusDays(8), hoy.plusDays(5), ExpenseStatus.PENDING, PaymentMethod.TRANSFER, null));
        gastos.crear(admin, new ExpenseRequest(ExpenseCategory.RENT, "Cuota de bodega (demo)", new BigDecimal("450000"),
                hoy.minusDays(12), hoy.minusDays(1), ExpenseStatus.PENDING, PaymentMethod.TRANSFER, "Vencido"));
    }

    private ExpenseRequest gasto(ExpenseCategory categoria, String descripcion, int valor, LocalDate fecha, PaymentMethod metodo) {
        return new ExpenseRequest(categoria, descripcion, BigDecimal.valueOf(valor), fecha, null, ExpenseStatus.PAID, metodo, null);
    }

    /** Mueve la fecha de la venta y de sus movimientos de inventario (solo para datos de demostración). */
    private void moverFechaDeVenta(Long ventaId, Instant momento) {
        var marca = java.sql.Timestamp.from(momento);
        jdbc.sql("UPDATE sale SET created_at = :momento WHERE id = :id").param("momento", marca).param("id", ventaId).update();
        jdbc.sql("UPDATE inventory_movement SET created_at = :momento WHERE sale_id = :id").param("momento", marca).param("id", ventaId).update();
    }
}
