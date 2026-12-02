<div align="center">

# SportHub — Plataforma de Reservas & Pagos con Stripe

**Reserva de canchas y espacios en tiempo real con disponibilidad horaria, bloqueo anti-duplicados en PostgreSQL y confirmación de pagos mediante Webhooks firmados de Stripe.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout_%26_Webhooks-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

</div>

---

## Descripción General

**SportHub** es una aplicación Full-Stack diseñada para gestionar reservas de instalaciones deportivas y espacios de coworking. A diferencia de un CRUD tradicional, implementa un **flujo de pagos seguro orientado a producción**:

- **Cálculo de precios 100% en el servidor:** El cliente nunca envía montos; el backend calcula el total en centavos (`pricePerHourCents × horas`) dentro de una transacción.
- **Prevención de doble reserva (Concurrencia):** Uso de transacciones en PostgreSQL (`prisma.$transaction`) que validan solapamiento de horarios y bloquean el turno en estado `PENDING` por 15 minutos durante el checkout.
- **Webhooks firmados e idempotentes:** La reserva pasa a `CONFIRMED` únicamente tras verificar la firma criptográfica `stripe-signature` en `POST /api/webhooks/stripe`, evitando registros duplicados si Stripe reintenta el evento.
- **Experiencia Zero-Friction para pruebas:** Botón **Demo 1-Clic**, barra con tarjeta de prueba de Stripe copiable al instante, **Modo Claro / Oscuro** persistente y diseño **Mobile-First**.

---

## Flujo de Reserva y Pago (Stripe + Webhook)

```mermaid
sequenceDiagram
    actor U as Usuario (React SPA)
    participant API as Backend (Express + Prisma)
    participant DB as PostgreSQL (Supabase)
    participant S as Stripe Checkout

    U->>API: POST /api/bookings/checkout (spaceId, date, startHour, endHour)
    API->>DB: Transacción: validar disponibilidad y crear Booking (PENDING, +15m)
    DB-->>API: Booking creado + totalCents
    API->>S: stripe.checkout.sessions.create()
    S-->>API: checkoutUrl
    API-->>U: Redirige a Stripe Checkout
    U->>S: Completa pago (4242 4242...)
    S-->>U: Redirige a /checkout/success?session_id=...
    S->>API: POST /api/webhooks/stripe (checkout.session.completed + firma)
    API->>API: Verifica stripe.webhooks.constructEvent()
    API->>DB: Transacción idempotente: Booking -> CONFIRMED + crea Payment
```

---

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons |
| **Backend** | Node.js, Express, TypeScript, Zod (validación), JWT (`jsonwebtoken`), `bcryptjs` |
| **Base de Datos** | PostgreSQL (Supabase), Prisma ORM (`User`, `Space`, `Booking`, `Payment`) |
| **Pagos** | Stripe SDK (`checkout.sessions` + `webhooks.constructEvent`) en Modo Sandbox |

---

## Estructura del Proyecto

```text
reservas-stripe/
├── backend/
│   ├── prisma/
│   │   ├── migrations/          # Migraciones SQL versionadas
│   │   ├── schema.prisma        # Modelos User, Space, Booking, Payment
│   │   └── seed.ts              # Usuarios demo/admin y 4 espacios iniciales
│   └── src/
│       ├── config/env.ts        # Validación estricta de variables de entorno con Zod
│       ├── lib/                 # Clientes singleton de Prisma y Stripe
│       ├── middlewares/         # Auth JWT, rol ADMIN y manejo centralizado de errores
│       ├── modules/
│       │   ├── auth/            # Registro, login, perfil (/me) y login demo
│       │   ├── spaces/          # Catálogo, filtros y disponibilidad por fecha/hora
│       │   ├── bookings/        # Checkout transaccional, historial y cancelación
│       │   └── webhooks/        # Receptor raw-body para eventos firmados de Stripe
│       ├── app.ts
│       └── server.ts
└── frontend/
    └── src/
        ├── components/          # Navbar responsive, DemoBanner copiable, Footer
        ├── context/             # AuthContext (JWT) y ThemeContext (Light/Dark)
        ├── lib/                 # Cliente HTTP (apiRequest) y formateadores
        ├── pages/               # Home, SpaceDetail, Login, MyBookings, Success, Cancel
        └── types/               # Interfaces TypeScript compartidas
```

---

## Endpoints Principales de la API

| Método | Ruta | Auth | Descripción |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | No | Estado de salud del servidor |
| `POST` | `/api/auth/register` | No | Registro de nuevo usuario |
| `POST` | `/api/auth/login` | No | Inicio de sesión con email y contraseña |
| `POST` | `/api/auth/demo` | No | Acceso instantáneo con usuario demo |
| `GET` | `/api/auth/me` | JWT | Perfil del usuario autenticado |
| `GET` | `/api/spaces` | No | Listado de espacios (filtro opcional `?category=`) |
| `GET` | `/api/spaces/:id` | No | Detalle de un espacio |
| `GET` | `/api/spaces/:id/availability` | No | Bloques horarios disponibles (`?date=YYYY-MM-DD`) |
| `POST` | `/api/spaces` | Admin | Crear nuevo espacio |
| `POST` | `/api/bookings/checkout` | JWT | Bloquear horario (`PENDING`) y crear sesión Stripe |
| `GET` | `/api/bookings/me` | JWT | Historial de reservas y pagos del usuario |
| `GET` | `/api/bookings/session/:sessionId` | JWT | Consultar ticket por sesión de Stripe |
| `PATCH` | `/api/bookings/:id/cancel` | JWT | Cancelar reserva `PENDING` y liberar horario |
| `POST` | `/api/webhooks/stripe` | Firma | Webhook de Stripe (`checkout.session.completed` / `expired`) |

---

## Instalación y Uso Local

### 1. Clonar e instalar dependencias

```bash
git clone <URL_DE_TU_REPO>
cd reservas-stripe

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configurar variables de entorno

En `backend/`, crea un archivo `.env` tomando como base `backend/.env.example`:

```env
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

JWT_SECRET="tu_secreto_seguro_min_8_caracteres"
JWT_EXPIRES_IN="7d"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

### 3. Migrar base de datos y cargar datos iniciales

```bash
cd backend
npx prisma migrate dev
npm run prisma:seed
```

### 4. Ejecutar Backend y Frontend

```bash
# Terminal 1 — Backend (http://localhost:4000)
cd backend && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend && npm run dev
```

### 5. Probar Webhooks de Stripe en local (Opcional)

Con [Stripe CLI](https://stripe.com/docs/stripe-cli) instalado:

```bash
stripe listen --forward-to localhost:4000/api/webhooks/stripe
```

Copia el `whsec_...` que imprime la CLI en `backend/.env` como `STRIPE_WEBHOOK_SECRET`.

---

## Credenciales y Tarjeta de Prueba (Sandbox)

- **Acceso rápido:** Botón **Demo 1-Clic** en la barra superior (`demo@sporthub.dev` / `Demo1234!`).
- **Tarjeta de prueba Stripe:** `4242 4242 4242 4242` • **Exp:** cualquier fecha futura (ej. `12/30`) • **CVC:** `123`.
