-- ============================================================
--  db/init.sql  -  Estructura de la base de datos + datos de ejemplo
--
--  Docker ejecuta este archivo UNA sola vez, cuando crea la base
--  de datos por primera vez. Para volver a ejecutarlo desde cero:
--      docker compose down -v      (borra el volumen con los datos)
--      docker compose up --build
-- ============================================================

-- pgcrypto nos permite guardar contraseñas cifradas (bcrypt) desde SQL
--CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Las fechas se guardan/muestran con la hora de Bolivia
ALTER DATABASE ventas SET timezone TO 'America/La_Paz';

SET timezone TO 'America/La_Paz';

-- ------------------------------------------------------------
--  TABLAS
-- ------------------------------------------------------------

-- Personas que usan el sistema (inician sesión)
CREATE TABLE usuarios (
    id             SERIAL PRIMARY KEY,
    nombre         VARCHAR(100) NOT NULL,
    email          VARCHAR(120) NOT NULL UNIQUE,
    password_hash  TEXT         NOT NULL,
    rol            VARCHAR(20)  NOT NULL DEFAULT 'vendedor'
                   CHECK (rol IN ('admin', 'vendedor')),
    activo         BOOLEAN      NOT NULL DEFAULT TRUE,
    creado_en      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Agrupa los productos (Bebidas, Snacks, etc.)
CREATE TABLE categorias (
    id      SERIAL PRIMARY KEY,
    nombre  VARCHAR(80) NOT NULL UNIQUE
);

-- Lo que se vende
CREATE TABLE productos (
    id            SERIAL PRIMARY KEY,
    codigo        VARCHAR(30)    NOT NULL UNIQUE,
    nombre        VARCHAR(150)   NOT NULL,
    precio        NUMERIC(10,2)  NOT NULL CHECK (precio >= 0),
    stock         INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
    stock_minimo  INTEGER        NOT NULL DEFAULT 5 CHECK (stock_minimo >= 0),
    categoria_id  INTEGER        REFERENCES categorias(id) ON DELETE SET NULL,
    activo        BOOLEAN        NOT NULL DEFAULT TRUE,
    creado_en     TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- A quién se le vende
CREATE TABLE clientes (
    id         SERIAL PRIMARY KEY,
    nombre     VARCHAR(120) NOT NULL,
    documento  VARCHAR(30),               -- CI o NIT
    telefono   VARCHAR(30),
    email      VARCHAR(120),
    activo     BOOLEAN      NOT NULL DEFAULT TRUE,
    creado_en  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Cabecera de cada venta (una fila por venta)
CREATE TABLE ventas (
    id           SERIAL PRIMARY KEY,
    fecha        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    cliente_id   INTEGER        REFERENCES clientes(id),   -- NULL = consumidor final
    usuario_id   INTEGER        NOT NULL REFERENCES usuarios(id),
    subtotal     NUMERIC(10,2)  NOT NULL CHECK (subtotal >= 0),
    descuento    NUMERIC(10,2)  NOT NULL DEFAULT 0 CHECK (descuento >= 0),
    total        NUMERIC(10,2)  NOT NULL CHECK (total >= 0),
    metodo_pago  VARCHAR(20)    NOT NULL DEFAULT 'efectivo'
                 CHECK (metodo_pago IN ('efectivo', 'qr', 'tarjeta', 'transferencia')),
    estado       VARCHAR(20)    NOT NULL DEFAULT 'completada'
                 CHECK (estado IN ('completada', 'anulada'))
);

-- Detalle de cada venta (una fila por producto vendido)
CREATE TABLE detalle_venta (
    id               SERIAL PRIMARY KEY,
    venta_id         INTEGER        NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
    producto_id      INTEGER        NOT NULL REFERENCES productos(id),
    cantidad         INTEGER        NOT NULL CHECK (cantidad > 0),
    precio_unitario  NUMERIC(10,2)  NOT NULL CHECK (precio_unitario >= 0),  -- precio al momento de vender
    subtotal         NUMERIC(10,2)  NOT NULL CHECK (subtotal >= 0)
);

-- Índices: hacen más rápidas las búsquedas más comunes
CREATE INDEX idx_ventas_fecha          ON ventas(fecha);
CREATE INDEX idx_detalle_venta_venta   ON detalle_venta(venta_id);
CREATE INDEX idx_detalle_venta_prod    ON detalle_venta(producto_id);
CREATE INDEX idx_productos_nombre      ON productos(nombre);

-- ------------------------------------------------------------
--  DATOS DE EJEMPLO (para poder probar el sistema de inmediato)
-- ------------------------------------------------------------

-- Usuarios.   admin@ventas.com / admin123      vendedor@ventas.com / vendedor123
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
    ('Administrador', 'admin@ventas.com',    crypt('admin123',    gen_salt('bf', 10)), 'admin'),
    ('Vendedor Demo', 'vendedor@ventas.com', crypt('vendedor123', gen_salt('bf', 10)), 'vendedor');

INSERT INTO categorias (nombre) VALUES
    ('Bebidas'), ('Snacks'), ('Lácteos'), ('Abarrotes'), ('Limpieza');

INSERT INTO productos (codigo, nombre, precio, stock, stock_minimo, categoria_id) VALUES
    ('BEB-001', 'Agua mineral 600 ml',        3.00, 120, 20, 1),
    ('BEB-002', 'Gaseosa cola 2 litros',     12.00,  60, 10, 1),
    ('BEB-003', 'Jugo de naranja 1 litro',   10.00,  40, 10, 1),
    ('SNK-001', 'Papas fritas 90 g',          6.50,  80, 15, 2),
    ('SNK-002', 'Galletas de chocolate',      4.00, 100, 20, 2),
    ('SNK-003', 'Maní salado 100 g',          5.00,  50, 10, 2),
    ('LAC-001', 'Leche entera 1 litro',       8.50,  70, 15, 3),
    ('LAC-002', 'Yogurt de frutilla 1 litro', 14.00, 30,  8, 3),
    ('LAC-003', 'Queso criollo 500 g',        32.00, 15,  5, 3),
    ('ABA-001', 'Arroz 1 kg',                 9.00,  90, 20, 4),
    ('ABA-002', 'Azúcar 1 kg',                7.50,  85, 20, 4),
    ('ABA-003', 'Aceite 1 litro',            16.00,  45, 10, 4),
    ('ABA-004', 'Fideo 400 g',                6.00,   4, 10, 4),   -- stock bajo a propósito (aparece en alertas)
    ('LIM-001', 'Detergente 1 kg',           18.00,  35, 8, 5),
    ('LIM-002', 'Lavandina 1 litro',          7.00,  40, 8, 5);

INSERT INTO clientes (nombre, documento, telefono, email) VALUES
    ('María Fernández',      '4521367',  '71234567', 'maria@correo.com'),
    ('Carlos Soliz',         '5873921',  '72345678', NULL),
    ('Tienda Don Pepe',      '1023456019','73456789', 'donpepe@correo.com'),
    ('Ana Rodríguez',        '6098213',  '74567890', NULL);
