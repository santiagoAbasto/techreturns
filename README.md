# TechReturns

E-commerce full stack para comercializar tecnología reacondicionada, con storefront, gestión administrativa, pagos y seguimiento de órdenes.

## Descripción

TechReturns centraliza el recorrido de compra de un comercio de productos tecnológicos reacondicionados: catálogo, carrito, cuenta, checkout, pago, historial de pedidos y facturas. También incorpora un panel restringido para administrar productos, inventario, imágenes y estados de órdenes.

El repositorio contiene una aplicación Angular y una API NestJS conectada a PostgreSQL mediante Prisma. El flujo principal integra Stripe Checkout, webhooks firmados, correo SMTP para recuperar contraseñas y Google Maps para completar direcciones. Por su alcance y por las brechas todavía visibles —pruebas acotadas, ausencia de migraciones versionadas y de CI/CD— se presenta como una **demo funcional**, no como evidencia de un producto desplegado en producción.

## Funcionalidades principales

- Catálogo público de productos activos con búsqueda, filtros por precio y paginación.
- Detalle de producto con imágenes, características, precio y stock.
- Registro, login y consulta de sesión mediante JWT.
- Recuperación de contraseña por código y enlace enviados por correo.
- Carrito y dirección persistidos en el navegador y separados por usuario.
- Creación de órdenes con precios recalculados en servidor, validación de stock y snapshot de productos.
- Checkout alojado en Stripe y confirmación de pago por webhook.
- Historial y detalle de órdenes con control de pertenencia; factura PDF descargable.
- Panel administrativo con resumen, alta, edición, activación y carga de imágenes de productos.
- Consulta administrativa de órdenes y actualización de estado.
- Health checks de API y base de datos.

## Arquitectura

Monorepo simple con dos aplicaciones independientes. El frontend usa componentes standalone y carga diferida. Angular genera una salida de servidor, pero las rutas actuales están configuradas con `RenderMode.Client`. La API se divide por dominio en controladores HTTP, servicios de negocio y persistencia Prisma.

La comunicación principal es REST/JSON. Stripe notifica pagos de forma asíncrona mediante webhook; no existen colas, workers ni multi-tenancy en el código revisado.

```text
Usuario / Administrador
          |
          v
Angular 22
          |
          | REST + JWT Bearer
          v
NestJS 11 (API modular)
    |        |         |
    v        v         v
 Prisma    Stripe     SMTP
    |        |
    v        +--> webhook firmado --> API
PostgreSQL

Google Maps Places/Geocoder se consume desde el navegador.
```

## Stack tecnológico

### Backend

- Node.js 24.21.0 LTS, NestJS 11.2, TypeScript 6.0 y RxJS 7.8.
- Prisma 7.10 con adaptador `@prisma/adapter-pg`, Passport, JWT, bcrypt y Class Validator.
- Stripe SDK 22.
- Puppeteer/Chromium para PDF y Nodemailer para SMTP.

### Frontend

- Angular 22.1 con componentes standalone, Router y formularios reactivos.
- TypeScript 6.0 y Stripe.js 9.
- SCSS y RxJS.
- Angular SSR como build/servidor; rutas actuales en modo cliente.

### Base de datos

- PostgreSQL 15 y Prisma Client 7.10. La conexión para el CLI se define en `prisma.config.ts`.

### Testing

- Jest 30 y Supertest en backend.
- Vitest 4 y Angular TestBed en frontend.

### DevOps / Infraestructura

- Docker, Docker Compose e imágenes `node:24.21.0-bookworm-slim` (versión alineada con `.nvmrc`).

### Integraciones

- Stripe Checkout/Webhooks, SMTP con Nodemailer y Google Maps Places/Geocoder.

## Modelo de datos

Prisma define las entidades `User`, `Product`, `ProductImage`, `ProductFeature`, `Order`, `OrderItem`, `Address`, `PasswordResetToken` y `ProductRelation`.

- El usuario tiene direcciones, órdenes y tokens; el correo es único y el rol se limita a `ADMIN` o `USER`.
- El producto tiene SKU único, stock, estado, imágenes, características y relaciones tipadas.
- La orden conserva snapshots financieros, de envío y de cada ítem. Su número es único y el estado usa un enum.
- La creación de una orden y el descuento de stock ocurren en una transacción Prisma.
- Los tokens de recuperación se guardan como hash SHA-256, con vencimiento y registro de uso.
- Hay índices para ambos lados de `ProductRelation` y restricciones únicas para correo, SKU, orden y relaciones duplicadas.

El repositorio incluye esquema y seed, pero no migraciones Prisma versionadas.

## Seguridad

- JWT Bearer con expiración y consulta del usuario en cada solicitud protegida.
- Roles en operaciones administrativas y verificación de pertenencia para pagar, consultar o facturar órdenes.
- Contraseñas con bcrypt; el registro exige longitud y complejidad mínima.
- Recuperación anti-enumeración con token de un solo uso, hash SHA-256 y expiración de 15 minutos.
- Rate limiting global y límites más estrictos en identidad y recuperación.
- `ValidationPipe` global con whitelist, rechazo de campos no declarados y transformación de DTO.
- Acceso mediante Prisma, que parametriza las consultas generadas.
- CORS por lista configurable, sin credenciales, y cabeceras defensivas para MIME sniffing, framing, referrer y recursos cross-origin.
- Webhook Stripe validado con firma sobre el cuerpo raw e idempotencia para órdenes ya pagadas.
- Uploads administrativos limitados a JPG, PNG o WebP, máximo 5 MB y nombres UUID.
- El servidor SSR de Angular solo acepta los hosts declarados en `security.allowedHosts` o en `NG_ALLOWED_HOSTS` (protección SSRF).
- Escapado de contenido dinámico en el correo de recuperación.

El JWT se almacena en `localStorage`; una publicación requiere especial atención al riesgo XSS. No se encontró una política CSP versionada. Claves y credenciales deben inyectarse desde configuración externa y no publicarse.

## APIs e integraciones

| Área | Endpoints principales | Acceso |
| --- | --- | --- |
| Sistema | `GET /health`, `GET /health/db` | Público |
| Identidad | `POST /auth/login`, `POST /auth/register`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me` | Mixto |
| Productos | `GET /products`, `GET /products/:id` | Público |
| Admin productos | `GET /products/admin`, `POST /products`, `PATCH /products/:id`, `PATCH /products/:id/toggle`, `POST /products/:id/images` | `ADMIN` |
| Órdenes | `POST /orders`, `POST /orders/:id/checkout`, `GET /orders`, `GET /orders/:id`, `GET /orders/:id/invoice`, `GET /orders/by-session/:sessionId` | JWT y pertenencia/rol |
| Admin órdenes | `GET /orders/admin/all`, `PATCH /orders/admin/:id/status` | `ADMIN` |
| Pagos | `POST /webhooks/stripe` | Firma Stripe |

Stripe devuelve al frontend una sesión alojada. El evento `checkout.session.completed` actualiza estado, totales, moneda y dirección. SMTP se usa para recuperación de contraseña y Google Maps asiste la captura de direcciones.

## Testing y calidad

La verificación local con Node.js 24.21.0 comprobó:

- Backend: **2 suites y 2 pruebas unitarias aprobadas** con Jest; ESLint sin errores.
- Frontend: **7 archivos y 8 pruebas aprobadas** con Vitest/Angular TestBed.
- Builds de producción aprobados para NestJS y Angular.
- `npm audit` sin vulnerabilidades reportadas en ambos paquetes.
- Stack Docker levantado: `/health` y `/health/db` responden 200 y la web renderiza por SSR.

Existe además una prueba E2E con Supertest (2 casos: `/health` y `/health/db`) que levanta la aplicación completa y requiere una base de datos accesible; se verificó dentro del contenedor de la API con `docker exec techreturns-api npx jest --config test/jest-e2e.json`. No hay evidencia de pruebas de carga ni una métrica de cobertura. ESLint y Prettier están configurados en backend; Angular aplica presupuestos de tamaño en el build.

```bash
cd backend/techreturns-api
npm test
npm run test:e2e
npm run build

cd ../../frontend/techreturns-web
npm test -- --watch=false
npm run build
```

## DevOps y despliegue

`docker-compose.yml` define PostgreSQL 15, API, web y pgAdmin opcional en una red dedicada. PostgreSQL usa un volumen nombrado y las imágenes cargadas se persisten mediante un volumen enlazado. El backend incorpora Chromium; ambos Dockerfiles instalan con `npm ci`.

No se encontraron GitHub Actions, GitLab CI, Jenkins, Kubernetes, Helm ni scripts cloud. El repositorio documenta un entorno local/contenedorizado, no un despliegue productivo automatizado.

## Instalación local

Requisitos: Node.js 24.21.0 LTS (`.nvmrc`; se admite `>=24.15.0`), npm, Docker Compose y credenciales propias de Stripe/SMTP si se prueban esas integraciones. Stripe CLI es opcional para webhooks locales.

1. Clonar y seleccionar Node:

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd techreturns
   nvm use
   ```

2. Crear `backend/techreturns-api/.env` con valores propios:

   ```env
   DATABASE_URL="postgresql://<usuario>:<password>@localhost:5432/<base>"
   JWT_SECRET="<secreto-largo-y-aleatorio>"
   JWT_EXPIRES_IN="7d"
   FRONTEND_URL="http://localhost:4200"
   CORS_ORIGINS="http://localhost:4200"
   SMTP_HOST="<host>"
   SMTP_PORT="<puerto>"
   SMTP_USER="<usuario>"
   SMTP_PASS="<password>"
   SMTP_FROM="<remitente>"
   STRIPE_SECRET_KEY="<clave-secreta>"
   STRIPE_WEBHOOK_SECRET="<secreto-webhook>"
   STRIPE_TAX_ENABLED="false"
   ```

3. Iniciar la base y preparar la API. `prisma.config.ts` lee `DATABASE_URL` del `.env` y define el seed. Al no existir migraciones versionadas, `db push` sincroniza un entorno local nuevo:

   ```bash
   docker compose up -d db
   cd backend/techreturns-api
   npm ci
   npm run prisma:generate
   npx prisma db push
   npm run prisma:seed
   npm run start:dev
   ```

   El seed es opcional; revíselo antes de usarlo fuera de desarrollo.

4. En otra terminal, iniciar la web:

   ```bash
   cd frontend/techreturns-web
   npm ci
   npm start
   ```

Web: `http://localhost:4200`. API: `http://localhost:3000`. Como alternativa, con el `.env` configurado: `docker compose up --build db api web`. Para publicar la web bajo otro dominio, añádalo a `NG_ALLOWED_HOSTS` en `docker-compose.yml`.

## Estructura del proyecto

```text
techreturns/
├── backend/techreturns-api/
│   ├── prisma/                 # Esquema y seed
│   ├── src/
│   │   ├── auth/               # JWT, roles y recuperación
│   │   ├── products/           # Catálogo y administración
│   │   ├── orders/             # Órdenes, stock y facturas
│   │   ├── payments/           # Cliente Stripe
│   │   ├── webhooks/           # Confirmación de pagos
│   │   ├── mail/               # SMTP
│   │   ├── health/             # Health checks
│   │   └── prisma/             # Acceso a datos
│   ├── test/                   # Prueba E2E
│   ├── prisma.config.ts        # Conexión del CLI y seed (Prisma 7)
│   └── Dockerfile
├── frontend/techreturns-web/
│   ├── src/app/core/           # Servicios, guards, modelos e interceptor
│   ├── src/app/pages/          # Storefront, cuenta y administración
│   ├── src/app/shared/         # Componentes compartidos
│   └── Dockerfile
├── docker-compose.yml
├── package.json                # Atajos del workspace
└── README.md
```

## Decisiones técnicas destacables

- Los importes y el stock se consultan en servidor; el backend no confía en precios del cliente.
- La orden conserva snapshots para mantener el contexto histórico de la compra.
- Orden y reducción de inventario se agrupan en una transacción Prisma.
- El pago se confirma con webhook firmado e idempotente, no con el retorno del navegador.
- Las vistas son lazy y los servicios comprueban la plataforma antes de usar APIs del navegador.

## Desafíos técnicos resueltos

- **Problema:** consistencia entre carrito, precio, stock y orden. **Solución:** reagrupar cantidades, validar productos activos/stock, calcular importes en backend y escribir dentro de una transacción.
- **Problema:** reconciliar un checkout externo. **Solución:** verificar la firma Stripe sobre el cuerpo raw, asociar la sesión mediante metadata y evitar reprocesar órdenes pagadas.
- **Problema:** mantener sesión y carrito con ejecución de servidor. **Solución:** proteger `localStorage` con comprobaciones de plataforma, hidratar mediante `/auth/me` y aislar el carrito por usuario.

## Estado del proyecto

**Demo funcional.** El flujo comercial y la administración están implementados y compilables, con pruebas básicas y Docker. No hay despliegue verificable, pipeline CI/CD, migraciones versionadas ni cobertura amplia de reglas de negocio e integraciones.

## Mi contribución

La contribución demostrable abarca el desarrollo full stack del storefront y panel administrativo; la API de autenticación, productos, órdenes, pagos y correo; el modelo Prisma; y el entorno Docker. También están implementados los controles por rol/pertenencia, la validación de inventario y precios en servidor, los webhooks firmados y las facturas PDF.

No se atribuyen liderazgo, coordinación de equipo ni resultados comerciales porque el repositorio no aporta evidencia suficiente.

## Resumen para portfolio

### Portfolio Summary

Nombre:
TechReturns

Tipo:
Demo funcional de e-commerce full stack.

Rol:
Desarrollo full stack documentado por la implementación del repositorio.

Descripción corta:
Plataforma de tecnología reacondicionada con catálogo, autenticación, carrito, Stripe, órdenes, facturas PDF y panel administrativo.

Stack principal:
Angular 22, NestJS 11, TypeScript 6, Prisma 7, PostgreSQL 15, Stripe, Node.js 24 LTS y Docker Compose.

Arquitectura:
Monorepo con aplicación Angular y API REST modular NestJS; PostgreSQL mediante Prisma e integraciones externas por servicios y webhook.

Seguridad:
JWT Bearer, roles, autorización por pertenencia, bcrypt, DTO validados, rate limiting, CORS configurable, firma de webhooks y uploads restringidos.

Testing:
Jest/Supertest y Vitest/Angular TestBed; 2 pruebas unitarias backend y 8 frontend verificadas.

DevOps:
Dockerfiles y Compose para web, API, PostgreSQL y pgAdmin; sin CI/CD versionado.

IA:
No hay inteligencia artificial implementada.

5 habilidades clave:
1\. Arquitectura full stack con Angular y NestJS.
2. Diseño de APIs REST y control de acceso.
3. Modelado relacional y transacciones Prisma/PostgreSQL.
4. Integración de pagos y webhooks Stripe.
5. Contenedorización y testing automatizado.

3 logros o aportes verificables:

- Flujo completo desde catálogo y carrito hasta pago, webhook e historial de órdenes.
- Operaciones administrativas y recursos de usuario protegidos con JWT, roles y pertenencia.
- Entorno contenedorizado con builds y suites automatizadas funcionales en frontend y backend.

Nivel de madurez:
Demo funcional end-to-end; requiere reforzar migraciones, pruebas, secretos y automatización antes de producción.

Elementos que no deben publicarse:

- Claves Stripe/Google Maps, secretos JWT/webhook, credenciales SMTP/PostgreSQL, datos personales, archivos `.env` y cuentas del seed.

## Evidencia técnica

| Afirmación | Evidencia |
| --- | --- |
| Angular 22 y rutas diferidas | `frontend/techreturns-web/package.json`, `frontend/techreturns-web/src/app/app.routes.ts` |
| NestJS 11 y API modular | `backend/techreturns-api/package.json`, `backend/techreturns-api/src/app.module.ts` |
| PostgreSQL y Prisma 7 | `backend/techreturns-api/prisma/schema.prisma`, `backend/techreturns-api/prisma.config.ts`, `backend/techreturns-api/src/prisma/prisma.service.ts` |
| Node.js 24 LTS | `.nvmrc`, `engines` en ambos `package.json`, ambos `Dockerfile` |
| JWT, roles y pertenencia | `backend/techreturns-api/src/auth/`, `backend/techreturns-api/src/products/products.controller.ts`, `backend/techreturns-api/src/orders/` |
| Stripe y webhook firmado | `backend/techreturns-api/src/payments/stripe.service.ts`, `backend/techreturns-api/src/webhooks/webhooks.controller.ts` |
| Recuperación por correo | `backend/techreturns-api/src/auth/password-reset/`, `backend/techreturns-api/src/mail/mail.service.ts` |
| PDF con Puppeteer | `backend/techreturns-api/src/orders/orders.service.ts`, `backend/techreturns-api/Dockerfile` |
| Pruebas automatizadas | `backend/techreturns-api/src/*.spec.ts`, `test/`, `frontend/techreturns-web/src/app/**/*.spec.ts` |
| Docker Compose | `docker-compose.yml`, ambos `Dockerfile` |
| Sin CI/CD versionado | No se encontraron workflows, `.gitlab-ci.yml` ni `Jenkinsfile` |
