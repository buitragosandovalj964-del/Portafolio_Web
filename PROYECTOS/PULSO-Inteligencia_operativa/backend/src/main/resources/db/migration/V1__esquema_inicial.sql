-- PULSO · Esquema inicial
-- Reglas del modelo:
--  * Toda tabla comercial lleva business_id (aislamiento entre negocios).
--  * Dinero en NUMERIC(14,2). Cantidades de stock en enteros (limitación del MVP).
--  * Ventas y movimientos de inventario NUNCA se borran: se anulan con un nuevo movimiento.
--  * El stock no puede ser negativo: lo garantiza la base de datos con un CHECK.

CREATE TABLE business (
    id                BIGSERIAL PRIMARY KEY,
    name              VARCHAR(120) NOT NULL,
    tax_id            VARCHAR(30),
    phone             VARCHAR(30),
    address           VARCHAR(200),
    currency          VARCHAR(3)   NOT NULL DEFAULT 'COP',
    last_sale_number  BIGINT       NOT NULL DEFAULT 0,   -- consecutivo de ventas por negocio
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE app_user (
    id             BIGSERIAL PRIMARY KEY,
    business_id    BIGINT       NOT NULL REFERENCES business (id),
    full_name      VARCHAR(120) NOT NULL,
    email          VARCHAR(160) NOT NULL,
    password_hash  VARCHAR(100) NOT NULL,
    role           VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN', 'MANAGER', 'CASHIER')),
    active         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_app_user_email ON app_user (lower(email));
CREATE INDEX idx_app_user_business ON app_user (business_id);

-- Solo se guarda el HASH del refresh token, nunca el token en claro.
CREATE TABLE refresh_token (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT      NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    token_hash  VARCHAR(64) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked     BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_token_user ON refresh_token (user_id);

CREATE TABLE category (
    id           BIGSERIAL PRIMARY KEY,
    business_id  BIGINT       NOT NULL REFERENCES business (id),
    name         VARCHAR(80)  NOT NULL,
    description  VARCHAR(200),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT uq_category_name UNIQUE (business_id, name)
);

CREATE TABLE product (
    id           BIGSERIAL PRIMARY KEY,
    business_id  BIGINT         NOT NULL REFERENCES business (id),
    category_id  BIGINT         REFERENCES category (id),
    sku          VARCHAR(40)    NOT NULL,
    name         VARCHAR(150)   NOT NULL,
    description  VARCHAR(500),
    barcode      VARCHAR(40),
    image_url    VARCHAR(300),
    unit         VARCHAR(20)    NOT NULL DEFAULT 'unidad',
    cost_price   NUMERIC(14, 2) NOT NULL CHECK (cost_price >= 0),
    -- El precio de venta INCLUYE IVA (así venden los negocios en Colombia).
    sale_price   NUMERIC(14, 2) NOT NULL CHECK (sale_price >= 0),
    tax_rate     NUMERIC(5, 2)  NOT NULL DEFAULT 0 CHECK (tax_rate IN (0, 5, 19)),
    stock        INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
    min_stock    INTEGER        NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
    active       BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
    CONSTRAINT uq_product_sku UNIQUE (business_id, sku)
);
CREATE UNIQUE INDEX uq_product_barcode ON product (business_id, barcode) WHERE barcode IS NOT NULL;
CREATE INDEX idx_product_business_active ON product (business_id, active);
CREATE INDEX idx_product_category ON product (category_id);

CREATE TABLE customer (
    id           BIGSERIAL PRIMARY KEY,
    business_id  BIGINT       NOT NULL REFERENCES business (id),
    name         VARCHAR(120) NOT NULL,
    phone        VARCHAR(30),
    email        VARCHAR(160),
    document     VARCHAR(30),
    active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_customer_business ON customer (business_id, active);

CREATE TABLE supplier (
    id            BIGSERIAL PRIMARY KEY,
    business_id   BIGINT       NOT NULL REFERENCES business (id),
    name          VARCHAR(120) NOT NULL,
    tax_id        VARCHAR(30),
    contact_name  VARCHAR(120),
    phone         VARCHAR(30),
    email         VARCHAR(160),
    address       VARCHAR(200),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_supplier_business ON supplier (business_id, active);

CREATE TABLE sale (
    id              BIGSERIAL PRIMARY KEY,
    business_id     BIGINT         NOT NULL REFERENCES business (id),
    sale_number     BIGINT         NOT NULL,
    user_id         BIGINT         NOT NULL REFERENCES app_user (id),
    customer_id     BIGINT         REFERENCES customer (id),
    payment_method  VARCHAR(20)    NOT NULL CHECK (payment_method IN ('CASH', 'TRANSFER', 'CARD', 'OTHER')),
    status          VARCHAR(20)    NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('COMPLETED', 'CANCELLED')),
    subtotal        NUMERIC(14, 2) NOT NULL CHECK (subtotal >= 0),
    discount        NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    tax_amount      NUMERIC(14, 2) NOT NULL DEFAULT 0,   -- IVA incluido en el total (informativo)
    total           NUMERIC(14, 2) NOT NULL CHECK (total >= 0),
    cancel_reason   VARCHAR(300),
    cancelled_at    TIMESTAMPTZ,
    cancelled_by    BIGINT         REFERENCES app_user (id),
    created_at      TIMESTAMPTZ    NOT NULL DEFAULT now(),
    CONSTRAINT uq_sale_number UNIQUE (business_id, sale_number)
);
CREATE INDEX idx_sale_business_date ON sale (business_id, created_at);
CREATE INDEX idx_sale_user ON sale (business_id, user_id, created_at);
CREATE INDEX idx_sale_customer ON sale (customer_id);

-- Se guarda copia (snapshot) del nombre, precio y costo del momento de la venta:
-- si el producto cambia de precio después, el historial no se altera.
CREATE TABLE sale_item (
    id            BIGSERIAL PRIMARY KEY,
    sale_id       BIGINT         NOT NULL REFERENCES sale (id) ON DELETE CASCADE,
    product_id    BIGINT         NOT NULL REFERENCES product (id),
    product_name  VARCHAR(150)   NOT NULL,
    quantity      INTEGER        NOT NULL CHECK (quantity > 0),
    unit_price    NUMERIC(14, 2) NOT NULL,
    unit_cost     NUMERIC(14, 2) NOT NULL,
    tax_rate      NUMERIC(5, 2)  NOT NULL,
    tax_amount    NUMERIC(14, 2) NOT NULL,
    line_total    NUMERIC(14, 2) NOT NULL
);
CREATE INDEX idx_sale_item_sale ON sale_item (sale_id);
CREATE INDEX idx_sale_item_product ON sale_item (product_id);

-- Libro de movimientos: toda variación de stock deja una fila aquí.
-- quantity_change es con signo (+ entra, - sale). stock_after permite auditar el saldo.
CREATE TABLE inventory_movement (
    id               BIGSERIAL PRIMARY KEY,
    business_id      BIGINT       NOT NULL REFERENCES business (id),
    product_id       BIGINT       NOT NULL REFERENCES product (id),
    user_id          BIGINT       NOT NULL REFERENCES app_user (id),
    supplier_id      BIGINT       REFERENCES supplier (id),
    sale_id          BIGINT       REFERENCES sale (id),
    type             VARCHAR(20)  NOT NULL CHECK (type IN ('ENTRY', 'EXIT', 'ADJUSTMENT', 'SALE', 'SALE_CANCEL')),
    quantity_change  INTEGER      NOT NULL CHECK (quantity_change <> 0),
    stock_after      INTEGER      NOT NULL CHECK (stock_after >= 0),
    reason           VARCHAR(300),
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_movement_product ON inventory_movement (business_id, product_id, created_at DESC);
CREATE INDEX idx_movement_business_date ON inventory_movement (business_id, created_at DESC);
CREATE INDEX idx_movement_supplier ON inventory_movement (supplier_id);
CREATE INDEX idx_movement_sale ON inventory_movement (sale_id);

-- Los gastos pueden tener fecha de vencimiento y estado: así sirven también como "compromisos de pago".
CREATE TABLE expense (
    id              BIGSERIAL PRIMARY KEY,
    business_id     BIGINT         NOT NULL REFERENCES business (id),
    user_id         BIGINT         NOT NULL REFERENCES app_user (id),
    category        VARCHAR(30)    NOT NULL CHECK (category IN
                    ('RENT', 'UTILITIES', 'TRANSPORT', 'PURCHASES', 'PAYROLL', 'MAINTENANCE', 'OTHER')),
    description     VARCHAR(200)   NOT NULL,
    amount          NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    expense_date    DATE           NOT NULL,
    due_date        DATE,
    status          VARCHAR(10)    NOT NULL DEFAULT 'PAID' CHECK (status IN ('PAID', 'PENDING')),
    payment_method  VARCHAR(20)    NOT NULL CHECK (payment_method IN ('CASH', 'TRANSFER', 'CARD', 'OTHER')),
    notes           VARCHAR(500),
    created_at      TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ    NOT NULL DEFAULT now()
);
CREATE INDEX idx_expense_business_date ON expense (business_id, expense_date);

-- Auditoría solo de acciones críticas (usuarios, anulaciones, ajustes, configuración).
CREATE TABLE audit_log (
    id           BIGSERIAL PRIMARY KEY,
    business_id  BIGINT       NOT NULL REFERENCES business (id),
    user_id      BIGINT       REFERENCES app_user (id),
    action       VARCHAR(60)  NOT NULL,
    entity       VARCHAR(40)  NOT NULL,
    entity_id    BIGINT,
    detail       VARCHAR(500),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_business_date ON audit_log (business_id, created_at DESC);
