<div align="center">

<img src="docs/readme/banner.svg" alt="TechReturns — e-commerce de tecnología reacondicionada: catálogo, Stripe, órdenes, facturas y panel admin" width="100%">

<br/>

**Del catálogo al pago confirmado por webhook, con precios y stock que solo decide el servidor.**

<img alt="Demo funcional" src="https://img.shields.io/badge/estado-demo_funcional-FFD814?style=for-the-badge&labelColor=131921">
<img alt="Producción: no verificada" src="https://img.shields.io/badge/producci%C3%B3n-no_verificada-22C55E?style=for-the-badge&labelColor=131921">
<img alt="Docker Compose" src="https://img.shields.io/badge/entorno-Docker_Compose-F0C14B?style=for-the-badge&logo=docker&logoColor=131921&labelColor=131921">

<br/><br/>

<img alt="Angular 22" src="https://img.shields.io/badge/Angular-22.1-DD0031?style=flat-square&logo=angular&logoColor=white">
<img alt="NestJS 11" src="https://img.shields.io/badge/NestJS-11.2-E0234E?style=flat-square&logo=nestjs&logoColor=white">
<img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white">
<img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7.10-2D3748?style=flat-square&logo=prisma&logoColor=white">
<img alt="PostgreSQL 15" src="https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql&logoColor=white">
<img alt="Stripe" src="https://img.shields.io/badge/Stripe-Checkout_%2B_webhooks-635BFF?style=flat-square&logo=stripe&logoColor=white">
<img alt="Node 24 LTS" src="https://img.shields.io/badge/Node-24.21_LTS-339933?style=flat-square&logo=nodedotjs&logoColor=white">
<img alt="Jest 30" src="https://img.shields.io/badge/Jest-30-C21325?style=flat-square&logo=jest&logoColor=white">
<img alt="Vitest 4" src="https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white">

<br/><br/>

Tienda full stack para vender tecnología reacondicionada: storefront, cuenta del cliente,<br/>
checkout con Stripe, historial de órdenes con factura PDF y panel de administración.

</div>

<img src="docs/readme/divider.svg" alt="" width="100%">

## <img src="docs/readme/ic-indice.svg" width="24" height="24" alt=""> Contenido

- [El problema](#-el-problema)
- [La solución](#-la-solución)
- [Funcionalidades](#-funcionalidades)
- [Arquitectura](#-arquitectura)
- [Flujos de trabajo](#-flujos-de-trabajo)
- [Modelo de datos](#-modelo-de-datos)
- [Criterios y decisiones](#-criterios-y-decisiones)
- [Stack](#-stack)
- [Estructura del repo](#-estructura-del-repo)
- [Puesta en marcha](#-puesta-en-marcha)
- [Pruebas y calidad](#-pruebas-y-calidad)
- [Despliegue](#-despliegue)
- [Estado y pendientes](#-estado-y-pendientes)
- [Licencia y autoría](#-licencia-y-autoría)

## <img src="docs/readme/ic-problema.svg" width="24" height="24" alt=""> El problema

Un comercio de equipos reacondicionados tiene stock unitario y precios que cambian: si el carrito confía en el precio que manda el navegador, o si una orden se marca como pagada porque el cliente volvió de la pasarela, se venden equipos que ya no existen o al precio equivocado. Además, el cliente necesita su comprobante y el equipo interno, una forma simple de cargar productos y mover las órdenes.

## <img src="docs/readme/ic-solucion.svg" width="24" height="24" alt=""> La solución

Un monorepo con una **API NestJS** que recalcula precios y stock en el servidor, crea la orden dentro de una transacción y solo la da por pagada cuando **Stripe lo confirma por webhook firmado**, y una **web Angular** con storefront, cuenta y panel.

| Rol | Qué hace |
|---|---|
| **Visitante** | Busca y filtra productos, ve el detalle y arma su carrito |
| **Cliente** (`USER`) | Se registra, recupera su contraseña, paga con Stripe, ve sus órdenes y descarga facturas |
| **Administrador** (`ADMIN`) | Ve el resumen, crea, edita y activa productos con imágenes, y cambia el estado de las órdenes |

## <img src="docs/readme/ic-funcionalidades.svg" width="24" height="24" alt=""> Funcionalidades

<details open>
<summary><b>Storefront y cuenta</b></summary>

- Catálogo de productos activos con búsqueda, filtro por precio y paginación; detalle con imágenes, características, precio y stock.
- Registro, ingreso y sesión con JWT; recuperación de contraseña con código y enlace por correo.
- Carrito y dirección guardados en el navegador **por usuario**; Google Maps Places/Geocoder para completar la dirección.
- Checkout con Stripe, páginas de éxito y error, historial y detalle de órdenes, **factura PDF**.
</details>

<details open>
<summary><b>Panel de administración</b></summary>

- Resumen del negocio.
- Alta, edición, activación y carga de imágenes de productos (JPG, PNG o WebP, hasta 5 MB, nombre UUID).
- Listado de órdenes, detalle y cambio de estado.
</details>

<details>
<summary><b>API</b></summary>

| Área | Endpoints | Acceso |
|---|---|---|
| Sistema | `GET /health`, `GET /health/db` | Público |
| Identidad | `POST /auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `GET /auth/me` | Mixto |
| Productos | `GET /products`, `GET /products/:id` | Público |
| Admin productos | `GET /products/admin`, `POST /products`, `PATCH /products/:id`, `PATCH /products/:id/toggle`, `POST /products/:id/images` | `ADMIN` |
| Órdenes | `POST /orders`, `POST /orders/:id/checkout`, `GET /orders`, `GET /orders/:id`, `GET /orders/:id/invoice`, `GET /orders/by-session/:sessionId` | JWT y pertenencia |
| Admin órdenes | `GET /orders/admin/all`, `PATCH /orders/admin/:id/status` | `ADMIN` |
| Pagos | `POST /webhooks/stripe` | Firma de Stripe |
</details>

<img src="docs/readme/divider.svg" alt="" width="100%">

## <img src="docs/readme/ic-arquitectura.svg" width="24" height="24" alt=""> Arquitectura

<img src="docs/readme/flujo.svg" alt="Cómo se compra: el cliente arma el carrito, la API crea la orden con precio y stock del servidor, Stripe cobra en su checkout alojado, el webhook firmado confirma el pago y la factura sale en PDF con Puppeteer" width="100%">

```mermaid
flowchart LR
    U(["Cliente o administrador"]) --> WEB["Angular 22<br/>standalone, lazy, SSR en build"]
    WEB -->|"REST + JWT Bearer"| API["NestJS 11<br/>auth, products, orders, payments"]
    WEB -.->|"Places y Geocoder"| GM["Google Maps"]
    API --> PR["Prisma 7<br/>adapter-pg"]
    PR --> DB[("PostgreSQL 15")]
    API -->|"crea sesión"| ST["Stripe Checkout"]
    ST -->|"webhook firmado"| WH["/webhooks/stripe"]
    WH --> API
    API -->|"SMTP"| MAIL["Nodemailer<br/>recuperación de contraseña"]
    API --> PDF["Puppeteer + Chromium<br/>factura PDF"]
    API --> UP[("uploads/<br/>imágenes de productos")]
```

La API está dividida por dominio (controladores, servicios y Prisma). La web genera salida de servidor, pero las rutas actuales usan `RenderMode.Client`; el servidor SSR solo acepta los hosts declarados (`NG_ALLOWED_HOSTS`) para evitar SSRF. No hay colas ni workers: el único proceso asíncrono es el webhook de Stripe.

## <img src="docs/readme/ic-flujos.svg" width="24" height="24" alt=""> Flujos de trabajo

### Compra y confirmación del pago

```mermaid
sequenceDiagram
    autonumber
    participant C as Cliente
    participant W as Angular
    participant A as API NestJS
    participant DB as PostgreSQL
    participant S as Stripe
    C->>W: confirma el carrito y la dirección
    W->>A: POST /orders (JWT)
    A->>DB: valida productos activos y stock, recalcula importes
    A->>DB: transacción: crea orden PENDING con snapshot y descuenta stock
    W->>A: POST /orders/:id/checkout
    A->>S: crea Checkout Session (metadata con la orden)
    S-->>C: página de pago alojada
    S->>A: checkout.session.completed (firma sobre el cuerpo raw)
    alt orden ya pagada
        A-->>S: 200 sin reprocesar
    else orden pendiente
        A->>DB: PAID con totales, moneda y dirección de Stripe
    end
    C->>W: vuelve a checkout-success
    W->>A: GET /orders/by-session/:sessionId
    C->>A: GET /orders/:id/invoice
    A-->>C: factura PDF
```

### Estados de una orden

```mermaid
stateDiagram-v2
    [*] --> PENDING: la API crea la orden
    PENDING --> PAID: webhook de Stripe confirmado
    PENDING --> CANCELLED: el administrador la cancela
    PAID --> SHIPPED: el administrador la despacha
    PAID --> REFUNDED: el administrador registra la devolución
    PAID --> CANCELLED
    SHIPPED --> REFUNDED
    SHIPPED --> [*]
    REFUNDED --> [*]
    CANCELLED --> [*]
```

El paso a `PAID` solo lo hace el webhook. El cambio manual desde el panel acepta cualquier estado del enum: las transiciones de arriba son el uso esperado, no una validación del código.

<img src="docs/readme/divider.svg" alt="" width="100%">

## <img src="docs/readme/ic-datos.svg" width="24" height="24" alt=""> Modelo de datos

```mermaid
erDiagram
    USER ||--o{ ADDRESS : guarda
    USER ||--o{ ORDER : compra
    USER ||--o{ PASSWORD_RESET_TOKEN : solicita
    ORDER ||--|{ ORDER_ITEM : contiene
    PRODUCT ||--o{ ORDER_ITEM : vendido_en
    PRODUCT ||--o{ PRODUCT_IMAGE : muestra
    PRODUCT ||--o{ PRODUCT_FEATURE : describe
    PRODUCT ||--o{ PRODUCT_RELATION : relaciona
    USER {
        string id
        string email
        string role
        boolean isActive
    }
    PRODUCT {
        string id
        string sku
        string title
        decimal price
        int stock
        boolean isActive
    }
    ORDER {
        string id
        string orderNumber
        string status
        decimal subtotal
        decimal tax
        decimal total
        string currency
        json shippingAddress
        string checkoutSessionId
    }
    ORDER_ITEM {
        string id
        string title
        decimal unitPrice
        int quantity
    }
    PASSWORD_RESET_TOKEN {
        string id
        string tokenHash
        datetime expiresAt
        datetime usedAt
    }
    PRODUCT_RELATION {
        string id
        string type
    }
```

Roles `ADMIN` y `USER`; relaciones de producto `FREQUENTLY_BOUGHT`, `SIMILAR` y `ACCESSORY`. Correo, SKU, número de orden y relaciones duplicadas tienen restricción única. Hay esquema y seed, pero **no migraciones versionadas**.

## <img src="docs/readme/ic-criterios.svg" width="24" height="24" alt=""> Criterios y decisiones

| Decisión | Por qué |
|---|---|
| Precios y stock se calculan en el servidor | El backend nunca confía en el precio que manda el cliente |
| Orden y descuento de stock en una transacción Prisma | No se vende un equipo que ya no está |
| Snapshot de la orden y de cada ítem | La compra conserva título, precio y dirección aunque el producto cambie después |
| Pago confirmado por webhook firmado e idempotente | El retorno del navegador no prueba un cobro |
| Recuperación de contraseña anti-enumeración | Token de un solo uso, guardado como hash SHA-256, que vence a los 15 minutos |
| Carrito aislado por usuario y acceso a `localStorage` protegido por plataforma | Compatible con la salida de servidor de Angular |
| Rate limiting global y más estricto en identidad | Frena fuerza bruta en login y recuperación |
| `ValidationPipe` con whitelist y rechazo de campos extra | Nada que no esté en el DTO llega al servicio |

## <img src="docs/readme/ic-stack.svg" width="24" height="24" alt=""> Stack

| Capa | Tecnología | Versión |
|---|---|---|
| Runtime | Node.js | 24.21.0 LTS (`.nvmrc`) |
| API | NestJS · TypeScript · RxJS · Passport/JWT · bcrypt · class-validator | 11.2 · 6.0 · 7.8 |
| Datos | Prisma · `@prisma/adapter-pg` · PostgreSQL | 7.10 · 7.10 · 15 |
| Pagos | Stripe SDK (servidor) · Stripe.js (web) | 22.6 · 9.16 |
| Documentos y correo | Puppeteer (Chromium) · Nodemailer | 25 · 10 |
| Web | Angular · `@angular/ssr` · SCSS | 22.1.6 · 22.1.8 |
| Pruebas | Jest + Supertest (API) · Vitest + TestBed (web) | 30 · 4.1 |
| Infra | Docker Compose: PostgreSQL, API, web y pgAdmin | imágenes `node:24.21.0-bookworm-slim` |

## <img src="docs/readme/ic-estructura.svg" width="24" height="24" alt=""> Estructura del repo

```text
backend/techreturns-api/
├── prisma/            schema.prisma y seed
├── src/               auth, products, orders, payments, webhooks, mail, health, prisma
├── test/              prueba E2E con Supertest
├── prisma.config.ts   conexión del CLI y seed (Prisma 7)
└── Dockerfile
frontend/techreturns-web/
├── src/app/core/      servicios, guards, modelos e interceptor
├── src/app/pages/     home, detalle, carrito, checkout, cuenta, órdenes y panel admin
├── src/app/shared/    componentes compartidos
└── Dockerfile
docker-compose.yml     db, api, web y pgadmin
package.json           atajos del workspace (db, api, web, up, logs)
```

Las carpetas de la API y la web conservan los README de plantilla de NestJS y Angular CLI.

## <img src="docs/readme/ic-arranque.svg" width="24" height="24" alt=""> Puesta en marcha

Requisitos: Node.js 24.21.0 (`nvm use`), npm, Docker Compose y credenciales propias de Stripe y SMTP si se prueban esas integraciones. Stripe CLI es opcional para recibir webhooks en local.

```bash
docker compose up -d db
cd backend/techreturns-api
npm ci
npm run prisma:generate
npx prisma db push          # no hay migraciones versionadas
npm run prisma:seed         # opcional; revisarlo antes de usarlo fuera de desarrollo
npm run start:dev           # API en http://localhost:3000

cd frontend/techreturns-web
npm ci
npm start                   # web en http://localhost:4200
```

Alternativa con todo en contenedores: `npm run up` desde la raíz (equivale a `docker compose up -d db api web`).

Variables de `backend/techreturns-api/.env` (sin valores en el repo): `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `CORS_ORIGINS`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` y `STRIPE_TAX_ENABLED`. Para servir la web bajo otro dominio, agrégalo a `NG_ALLOWED_HOSTS`.

## <img src="docs/readme/ic-pruebas.svg" width="24" height="24" alt=""> Pruebas y calidad

```bash
cd backend/techreturns-api
npm test              # Jest: app.controller y health.controller
npm run test:e2e      # Supertest: /health y /health/db (necesita base)
npm run build

cd ../../frontend/techreturns-web
npm test -- --watch=false   # Vitest + TestBed
npm run build
```

- API: 2 archivos de prueba unitaria y 1 E2E. Web: 7 archivos `*.spec.ts`.
- La última verificación documentada (Node 24.21) dio 2 pruebas en verde en la API, 8 en la web, builds correctos y `npm audit` sin vulnerabilidades; no se volvió a correr para este README.
- ESLint y Prettier en la API; presupuestos de tamaño en el build de Angular. Sin cobertura medida ni CI.

## <img src="docs/readme/ic-despliegue.svg" width="24" height="24" alt=""> Despliegue

Solo hay entorno local en contenedores: `docker-compose.yml` levanta PostgreSQL 15 con volumen nombrado, la API (con Chromium para los PDF y las imágenes subidas en un volumen enlazado), la web y pgAdmin opcional. No hay workflows de CI/CD ni configuración de un servidor de producción.

## <img src="docs/readme/ic-estado.svg" width="24" height="24" alt=""> Estado y pendientes

- **Último commit:** 12 de septiembre de 2026 (`chore: upgrade stack (Angular 22, Prisma 7, TS 6, Node 24.21 LTS) and fix build/test issues`), rama `main`, 8 commits.
- **Demo funcional**: el flujo de compra y el panel están implementados y compilan.
- Pendiente: impuestos oficiales (el commit del sprint 4 lo marca como faltante; Stripe Tax está detrás de `STRIPE_TAX_ENABLED`), migraciones versionadas, más pruebas de reglas de negocio, CSP, CI y despliegue. El envío está limitado a direcciones de Estados Unidos en el checkout, y la cancelación automática de checkouts fallidos existe en el servicio pero ningún evento la invoca.
- El JWT vive en `localStorage`: antes de publicar hay que cuidar especialmente el riesgo de XSS.

## <img src="docs/readme/ic-licencia.svg" width="24" height="24" alt=""> Licencia y autoría

Software propietario. Todos los derechos reservados: no se distribuye sin autorización. Claves de Stripe y Google Maps, secretos JWT y de webhook, credenciales SMTP y de base, y las cuentas del seed nunca se publican.

Desarrollado por **Ing. Santiago Abasto** según el historial de git.

<div align="center">
<br/>
<img src="docs/readme/divider.svg" alt="" width="100%">
<sub>TechReturns · tecnología reacondicionada, del carrito al webhook</sub>
</div>
