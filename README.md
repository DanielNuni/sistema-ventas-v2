# Sistema de Ventas

Proyecto de **Taller de Programación**. Sistema web de ventas que funciona en celular y en computadora, hecho con **Next.js**, **PostgreSQL** y **Docker**.

---

## 1. Cómo ejecutarlo (3 pasos)

Necesitas tener instalados **Docker Desktop** y **Git Bash**.

```bash
# 1) Entra a la carpeta del proyecto
cd sistema-ventas

# 2) Construye y levanta todo (la primera vez tarda unos minutos)
docker compose up --build

# 3) Abre el navegador en:
#    http://localhost:3000
```

**Usuarios de prueba**

| Rol           | Correo               | Contraseña    |
|---------------|----------------------|---------------|
| Administrador | admin@ventas.com     | admin123      |
| Vendedor      | vendedor@ventas.com  | vendedor123   |

**Comandos útiles**

| Qué quieres hacer                          | Comando                                   |
|--------------------------------------------|-------------------------------------------|
| Apagar el sistema                          | `docker compose down`                     |
| Encenderlo en segundo plano                | `docker compose up -d`                    |
| Ver los mensajes (logs) de la app          | `docker compose logs -f app`              |
| Borrar TODOS los datos y empezar de cero   | `docker compose down -v` y luego `docker compose up --build` |

> Si cambias algo en `db/init.sql`, debes borrar el volumen (`down -v`) para que se vuelva a ejecutar.

> Al construir la imagen puede aparecer un aviso amarillo sobre `jose` y "Edge Runtime". Es normal e inofensivo: el sistema funciona igual.

### Probarlo desde el celular

1. Conecta el celular y la computadora a la **misma red Wi-Fi**.
2. En la computadora averigua tu IP (en Windows: `ipconfig`, busca "Dirección IPv4", por ejemplo `192.168.1.15`).
3. En el celular abre `http://192.168.1.15:3000`.

(Si no abre, es probable que el Firewall de Windows esté bloqueando el puerto 3000.)

---

## 2. Conectarse a la base de datos con DBeaver

Nueva conexión → PostgreSQL:

| Campo     | Valor         |
|-----------|---------------|
| Host      | `localhost`   |
| Puerto    | `5432`        |
| Base      | `ventas`      |
| Usuario   | `ventas_user` |
| Contraseña| `ventas_pass` |

El sistema tiene que estar encendido (`docker compose up`) para poder conectarte.

---

## 3. Qué hace el sistema (módulos)

| Módulo         | Qué permite                                                                 | Quién lo usa |
|----------------|------------------------------------------------------------------------------|--------------|
| **Login**      | Iniciar y cerrar sesión (contraseñas cifradas, sesión con JWT en cookie)     | Todos |
| **Inicio**     | Ventas de hoy, últimos 7 días, gráfico, más vendidos, alertas de stock bajo  | Todos |
| **Productos**  | Crear, editar, eliminar, buscar; categorías; stock y stock mínimo            | Admin modifica, vendedor consulta |
| **Clientes**   | Crear, editar, buscar (CI/NIT, teléfono, correo)                             | Todos (eliminar: admin) |
| **Ventas**     | Punto de venta con carrito, descuento, método de pago, cambio, boleta imprimible | Todos |
| **Historial**  | Lista de ventas con filtros por fecha y estado, detalle de cada venta        | Admin ve todas, vendedor las suyas |
| **Anular venta** | Anula una venta y devuelve los productos al inventario                     | Solo admin |
| **Reportes**   | Rango de fechas, ventas por día, más vendidos, por método de pago, stock bajo | Admin ve todo, vendedor lo suyo |
| **Usuarios**   | Crear usuarios, cambiar rol o contraseña, activar/desactivar                 | Solo admin |

### Reglas importantes que ya están implementadas

- **El precio nunca lo manda el navegador**: el servidor lo lee de la base. Así nadie puede cambiar el precio desde las herramientas del navegador.
- **Transacciones**: una venta guarda cabecera + detalle + descuento de stock como una sola operación. Si algo falla, no se guarda nada.
- **No se puede vender más del stock**, ni siquiera si dos vendedores venden lo mismo al mismo tiempo (se bloquea la fila con `FOR UPDATE`).
- **"Eliminar" = desactivar**: los productos y clientes no se borran de la base, se marcan como inactivos para no romper las ventas antiguas.

---

## 4. Estructura del proyecto

```
sistema-ventas/
├── docker-compose.yml      ← levanta la app + la base de datos
├── Dockerfile              ← receta para construir la imagen de la app
├── db/
│   └── init.sql            ← tablas + datos de ejemplo (se ejecuta al crear la base)
├── package.json            ← dependencias del proyecto
├── next.config.mjs         ← configuración de Next.js
├── tailwind.config.js      ← colores, fuentes y movimiento del diseño (Tailwind CSS)
└── src/
    ├── middleware.js       ← guardia: si no hay sesión, manda a /login
    ├── lib/                ← código de apoyo (no son pantallas)
    │   ├── db.js           ← conexión a PostgreSQL
    │   ├── jwt.js          ← crear y verificar el token de sesión
    │   ├── api-servidor.js ← sesión, roles y manejo de errores de la API
    │   ├── validaciones.js ← revisar los datos que llegan de los formularios
    │   ├── api.js          ← función que usan las pantallas para llamar a la API
    │   ├── useEntrada.js   ← ayuda para animar la entrada de elementos
    │   └── formato.js      ← mostrar dinero (Bs) y fechas
    ├── components/         ← piezas reutilizables de pantalla
    │   ├── Navbar.js       ← barra superior (con menú para celular)
    │   ├── Tabla.js        ← tabla en computadora / fichas en celular
    │   ├── Modal.js        ← ventana emergente de formularios
    │   └── ...             ← Alerta, Campo, Encabezado, GraficoBarras, DatoResumen, Marca, Iconos
    └── app/
        ├── layout.js       ← estructura base de todas las páginas
        ├── globals.css     ← estilos globales
        ├── login/          ← pantalla de login
        ├── (sistema)/      ← pantallas que requieren sesión
        │   ├── dashboard/  ← inicio
        │   ├── productos/
        │   ├── clientes/
        │   ├── ventas/     ← historial, nueva/ (punto de venta), [id]/ (boleta)
        │   ├── reportes/
        │   └── usuarios/
        └── api/            ← la API (devuelve JSON)
            ├── auth/       ← login, logout, me
            ├── productos/  ├── categorias/  ├── clientes/
            ├── ventas/     ← crear venta, detalle, anular
            ├── reportes/   └── usuarios/
```

### Cómo se conecta todo

```
Navegador (celular o PC)
   │  pantallas en React/Next.js  (src/app/(sistema)/...)
   │  llaman con fetch() a ──────────────┐
   ▼                                      ▼
Contenedor "app" (Next.js)          /api/...  devuelve JSON
   │  src/lib/db.js (consultas SQL)
   ▼
Contenedor "db" (PostgreSQL)  ←── DBeaver también se conecta aquí
```

Un ejemplo de seguimiento: al tocar **"Confirmar venta"**, la pantalla `ventas/nueva/page.js` envía los productos a `POST /api/ventas`; esa ruta (`api/ventas/route.js`) valida, calcula con los precios de la base, guarda todo en una transacción y responde con el número de venta; la pantalla muestra la boleta.

---

## 5. Base de datos

```
usuarios        categorias
                    │ 1
                    │
                    ▼ N
clientes ──1:N── ventas ──1:N── detalle_venta ──N:1── productos
                    ▲ N                                    ▲ N
                    │ 1                                    │ 1
                 usuarios                              categorias
```

| Tabla           | Qué guarda                                                      |
|-----------------|------------------------------------------------------------------|
| `usuarios`      | Quién entra al sistema (rol admin o vendedor)                   |
| `categorias`    | Grupos de productos                                             |
| `productos`     | Código, nombre, precio, stock, stock mínimo                     |
| `clientes`      | Nombre, CI/NIT, teléfono, correo                                |
| `ventas`        | Una fila por venta: fecha, cliente, vendedor, totales, método de pago, estado |
| `detalle_venta` | Una fila por producto vendido (con el precio que tenía ese día) |

El archivo `db/init.sql` tiene cada tabla comentada. Úsalo para dibujar el diagrama entidad-relación que te pidan en la defensa (por ejemplo desde DBeaver: clic derecho en la base → *View Diagram*).

---

## 6. Diseño para celular y computadora (responsive)

- **Tailwind CSS** con clases adaptables: por ejemplo `grid-cols-2 lg:grid-cols-4` significa "2 columnas en celular, 4 en pantalla grande".
- **Navbar**: enlaces en línea en computadora; botón de menú en celular.
- **Tablas**: en celular cada fila se convierte en una ficha (`components/Tabla.js`).
- **Formularios**: ventanas que suben desde abajo en celular y se centran en computadora.
- **Punto de venta**: productos y boleta lado a lado en computadora; apilados en celular, con una barra inferior para saltar al cobro.
- Botones y campos de 44 px de alto como mínimo (cómodos para el dedo) y letra de 16 px en los campos (el iPhone no hace zoom al escribir).

### Identidad visual: "el mostrador de una tienda"

La idea: papel de boleta sobre el mesón, tinta azul de bolígrafo y el amarillo de los cartelitos de precio. El elemento distintivo es **la boleta con borde dentado** (carrito y comprobante de venta); el resto de la interfaz es sobrio a propósito.

| Elemento      | Valor                                                                 |
|---------------|-----------------------------------------------------------------------|
| Tinta         | `#16233B` (texto y barra superior)                                    |
| Cartel        | `#F5C518` (acción principal y resaltes)                               |
| Papel / Mesón | `#FBFBF8` (hojas) / `#E4E8E3` (fondo)                                 |
| Sello / Caja  | `#B3261E` (errores, "Anulada") / `#17694C` (éxito)                    |
| Tipografía    | Barlow Condensed (títulos, precios) + Barlow (texto), cifras tabulares |

**Dónde cambiar el diseño:** los colores, fuentes y curvas de movimiento están en `tailwind.config.js`. Las clases reutilizables (`.btn-primario`, `.hoja`, `.ticket`, `.insignia-*`, `.input`) están en `src/app/globals.css`, comentadas. Las fuentes se instalan con `npm` (paquete `@fontsource`), por eso funcionan sin internet dentro de Docker.

### Reglas de movimiento (basadas en la filosofía de diseño de Emil Kowalski)

- **Solo se anima lo que ayuda**: lo que se hace cientos de veces al día (agregar al carrito, abrir el inicio, ver la boleta) casi no tiene animación.
- Los botones se hunden al presionar (`scale 0.97`, 120 ms): confirman que se tocó.
- Ventanas y menú: entre 140 y 280 ms, con curva de arranque rápido. **Salen más rápido de lo que entran.** Con la tecla Esc se cierran al instante.
- Solo se animan `transform` y `opacity` (no `width`, `height` ni `margin`), para que funcione fluido en celulares modestos.
- Los efectos *hover* solo se aplican en dispositivos con mouse (`hoverOnlyWhenSupported`).
- Se respeta "reducir movimiento" del sistema (regla `prefers-reduced-motion` al final de `globals.css`).

---

## 7. Ideas para ampliar (si te sobra tiempo)

- Control de compras a proveedores (entrada de stock).
- Exportar reportes a Excel/PDF.
- Descuentos por producto o por cliente.
- Cierre de caja diario.
- Subir fotos de los productos.
- Pasar a HTTPS y poner `secure: true` en la cookie (`src/app/api/auth/login/route.js`).

## 8. Seguridad: antes de entregar o publicar

- Cambia `JWT_SECRET` en `docker-compose.yml` por un texto largo y propio.
- Cambia las contraseñas de la base y de los usuarios de prueba.
- Borra el cuadro "Usuarios de prueba" de `src/app/login/page.js`.
