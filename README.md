# TechReturns

TechReturns es una tienda de tecnologia reacondicionada inspirada en un flujo tipo Amazon.

Hoy el proyecto incluye:
- storefront publico en Angular
- panel interno de administracion
- backend en NestJS con Prisma
- PostgreSQL en Docker
- autenticacion JWT con roles `ADMIN` y `USER`
- checkout con Stripe
- recuperacion de password por codigo y enlace enviado por correo
- carrito persistido por usuario

## Estado actual

El proyecto ya cubre un flujo bastante completo:
- catalogo publico de productos
- detalle de producto
- carrito y checkout
- historial de ordenes y cuenta
- login, registro, recovery y reset
- dashboard admin con metricas
- CRUD base de productos desde admin
- carga de imagenes de producto
- webhooks de Stripe

Arquitectura actual de ejecucion:
- `frontend` corre local
- `backend` corre local
- Docker se usa para infraestructura de soporte
  - `db`
  - `pgadmin`

## Stack

### Backend
- NestJS 11
- Prisma
- PostgreSQL
- JWT
- Nodemailer
- Stripe

### Frontend
- Angular 21
- Angular Router
- Reactive Forms
- Stripe.js

### Infra
- Docker Compose
- PostgreSQL 15
- pgAdmin

## Estructura

```text
techreturns/
├── backend/
│   └── techreturns-api/
├── frontend/
│   └── techreturns-web/
├── docker-compose.yml
└── README.md
```

## Modulos principales

### Storefront publico
- `home`
- `product-detail`
- `cart`
- `checkout`

### Cuenta de usuario
- `login`
- `register`
- `account`
- `orders`
- `forgot-password`
- `reset-password`

### Admin
- `admin dashboard`
- `admin products`
- `admin orders`

### Backend
- `auth`
- `products`
- `orders`
- `payments`
- `webhooks`
- `mail`
- `health`

## Funcionalidades implementadas

### Auth y sesiones
- login con JWT
- `GET /auth/me`
- roles `ADMIN` y `USER`
- guards en frontend y backend
- logout seguro
- carrito desacoplado al cerrar sesion

### Recovery de password
- solicitud de recuperacion por email
- envio de codigo de 6 digitos por correo
- envio de enlace de reset por correo
- pantalla de reset compatible con codigo manual o token por URL

### Catalogo y productos
- listado publico de productos activos
- filtros base de busqueda y precio
- detalle de producto con imagenes y features
- admin con create, update, toggle y upload de imagenes

### Ordenes y checkout
- carrito con persistencia por usuario
- checkout con Stripe
- ordenes de usuario
- resumen de ordenes
- admin con gestion de ordenes

### UX trabajada
- storefront visual mas cercano a ecommerce real
- separacion clara entre vista publica y admin
- login y register mejorados
- account y orders rediseñados
- carrito con comportamiento seguro por sesion

## Requisitos

- Node.js 20+
- npm
- Docker
- Docker Compose
- Stripe CLI

## Variables de entorno

### Backend

Crear `backend/techreturns-api/.env`

Ejemplo base:

```env
DATABASE_URL="postgresql://techreturns:techreturns123@localhost:5432/techreturns"
JWT_SECRET="super_secret_123"
JWT_EXPIRES_IN="7d"

FRONTEND_URL="http://localhost:4200"

SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="tu-correo"
SMTP_PASS="tu-password-o-app-password"
SMTP_FROM="TechReturns <tu-correo>"

STRIPE_SECRET_KEY="sk_test_xxx"
STRIPE_WEBHOOK_SECRET="whsec_xxx"
```

### Frontend

El frontend ya usa `http://localhost:3000` como API por defecto.

Archivo relevante:
- `frontend/techreturns-web/src/environments/environment.ts`

## Levantar infraestructura

Desde la raiz:

```bash
docker compose up -d db pgadmin
```

Servicios:
- PostgreSQL: `localhost:5432`
- pgAdmin: `http://localhost:5050`

Credenciales por defecto de pgAdmin:
- email: `admin@techreturns.com`
- password: `admin123`

## Levantar backend

```bash
cd backend/techreturns-api
npm install
npx prisma generate
npm run start:dev
```

Backend:
- `http://localhost:3000`

## Levantar frontend

```bash
cd frontend/techreturns-web
npm install
npm start
```

Frontend:
- `http://localhost:4200`

## Prisma

Comandos utiles:

```bash
cd backend/techreturns-api
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
```

## Stripe local

Escuchar webhooks:

```bash
stripe listen --forward-to localhost:3000/webhooks/stripe
```

Disparar un evento de prueba:

```bash
stripe trigger checkout.session.completed
```

## Usuarios de prueba

Segun tu seed o tu base actual, normalmente se usan:

### Admin
- `admin@techreturns.com`

### User
- `user@techreturns.com`

La password depende del seed/env que estes usando localmente.

## Endpoints importantes

### Auth
- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Products
- `GET /products`
- `GET /products/:id`
- `GET /products/admin`
- `POST /products`
- `PATCH /products/:id`
- `PATCH /products/:id/toggle`
- `POST /products/:id/images`

### Orders
- `POST /orders`
- `GET /orders`
- `GET /orders/:id`
- `POST /orders/:id/checkout`
- `GET /orders/admin/all`
- `PATCH /orders/admin/:id/status`

### Health
- `GET /health`
- `GET /health/db`

## Validaciones realizadas durante esta etapa

Se validaron en distintos momentos del trabajo:
- backend build
- backend tests
- conexion Prisma
- endpoints publicos de productos
- flujo de detalle de producto
- carrito y checkout
- auth y guards

Nota:
- algunas validaciones de Angular en este entorno quedaron limitadas por tiempos del runner, pero el proyecto se fue corrigiendo sobre arranque real en navegador

## Decisiones importantes de esta etapa

- la vista publica no expone link visible a admin
- el admin vive separado en `/admin`
- el flujo de compra ocurre en storefront publico
- el carrito ya no queda compartido entre sesiones
- al cerrar sesion se desacopla el carrito visible
- al volver a loguear un usuario recupera su propio carrito
- el recovery de password ahora esta orientado a codigo por correo

## Problemas comunes

### El frontend no conecta al backend

Verifica que el backend este corriendo en `localhost:3000`.

### Stripe webhook falla

Verifica:
- `stripe listen --forward-to localhost:3000/webhooks/stripe`
- `STRIPE_WEBHOOK_SECRET`

### Prisma no conecta a PostgreSQL

Verifica:
- contenedor `techreturns-db` activo
- `DATABASE_URL`
- puerto `5432`

### El carrito no aparece al volver a iniciar sesion

El carrito ahora es por usuario.
Debe restaurarse cuando el mismo usuario vuelve a autenticarse.

## Roadmap sugerido

Siguientes mejoras recomendadas:
- merge de carrito invitado con carrito autenticado
- persistencia real de foto de perfil en backend
- detalle de orden mejorado visualmente
- panel admin mas completo para ordenes y catalogo
- tests e2e para auth, cart y checkout
- deploy y variables de entorno de produccion

## Autor

Proyecto desarrollado por Santiago Alfredo Abasto Ortega.
