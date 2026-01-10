# Tech Returns 🚀

Sistema base estilo Amazon (por sprints) con:
- **Backend:** NestJS + Prisma + PostgreSQL (Docker)
- **Frontend:** Angular (local)
- **Auth:** JWT + Roles (**ADMIN / USER**)
- **Products:** GET protegido por JWT, POST solo ADMIN

---

## ✅ Estado del proyecto (Sprints)

### Sprint 0 — Infraestructura (CERRADO)
- Backend NestJS en Docker
- PostgreSQL en Docker
- Prisma conectado, migraciones OK
- Variables de entorno listas
- CORS habilitado para Angular (localhost:4200)

### Sprint 1 — Auth + Roles + Products MVP (CERRADO)
- Login con JWT: `POST /auth/login`
- Perfil actual: `GET /auth/me`
- Guards:
  - `JwtAuthGuard` (protege rutas)
  - `RolesGuard` + `@Roles()` (autoriza por rol)
- Productos:
  - `GET /products` (JWT requerido)
  - `POST /products` (solo ADMIN)
- Comportamiento validado:
  - USER → POST /products → 403 Forbidden ✅
  - ADMIN → POST /products → 201 Created ✅

---

## 🧱 Estructura del repositorio

```
techreturns/
├── backend/
│   └── techreturns-api/
│       ├── src/
│       ├── prisma/
│       ├── Dockerfile
│       └── package.json
├── frontend/
│   └── techreturns-web/
│       ├── src/
│       ├── angular.json
│       └── package.json
├── docker-compose.yml
├── README.md
└── .gitignore
```

---

## ⚙️ Requisitos
- Docker + Docker Compose
- Node.js 18+ (para frontend)
- Postman (para pruebas de API)

---

## 🔐 Variables de entorno

### Backend — `backend/techreturns-api/.env` (NO se sube a Git)

```env
DATABASE_URL="postgres://techreturns:techreturns123@db:5432/techreturns"
JWT_SECRET="super_secret_123"
JWT_EXPIRES_IN="7d"
```

> ⚠️ Dentro de Docker el host de la BD **NO es localhost**, es **db**.

---

## ▶️ Levantar Backend (Docker)

Desde la raíz del proyecto:

```bash
docker compose up -d --build
docker compose logs -f api
```

Servicios:
- API: http://localhost:3000
- PGAdmin: http://localhost:5050

---

## 🧬 Prisma (migraciones y seed)

Entrar al contenedor del API:

```bash
docker compose exec api sh
```

Ejecutar:

```bash
npx prisma generate
npx prisma migrate dev --name init_schema
npm run prisma:seed
```

Usuarios creados automáticamente:

### ADMIN
- email: admin@techreturns.com
- password: Admin123!

### USER
- email: user@techreturns.com
- password: User123!

---

## 🧪 Pruebas con Postman

### 1️⃣ Login
**POST** `/auth/login`

```json
{
  "email": "admin@techreturns.com",
  "password": "Admin123!"
}
```

Respuesta:
```json
{
  "access_token": "JWT_TOKEN",
  "user": {
    "id": "...",
    "email": "admin@techreturns.com",
    "role": "ADMIN"
  }
}
```

---

### 2️⃣ Perfil actual
**GET** `/auth/me`

Authorization:
- Bearer Token = `access_token`

---

### 3️⃣ Listar productos
**GET** `/products`
- Requiere JWT (ADMIN o USER)

---

### 4️⃣ Crear producto (solo ADMIN)
**POST** `/products`

Authorization:
- Bearer Token (ADMIN)

```json
{
  "title": "MacBook Pro M4 Pro 14",
  "description": "16GB RAM, 512GB SSD",
  "price": 12999.99,
  "stock": 3,
  "sku": "MBP-M4PRO-14-512"
}
```

---

## 🌐 Levantar Frontend (Angular local)

```bash
cd frontend/techreturns-web
npm install
npm run start
```

Frontend:
- http://localhost:4200

CORS ya configurado en backend.

---

## 🧯 Troubleshooting

### ❌ Error 403 en POST /products
- Token pertenece a USER
- Solución: usar token de ADMIN

### ❌ Prisma no conecta
- Verificar `DATABASE_URL`
- Usar `db` como host dentro de Docker

---

## 📌 Roadmap

### Sprint 2 (próximo)
- Angular AuthService + Interceptor JWT
- Guards de rutas (User / Admin)
- Layout Admin / User
- CRUD completo de productos desde UI

---

## 👨‍💻 Autor
Proyecto desarrollado por **Santiago Alfredo Abasto Ortega**  
Ingeniero de Sistemas
