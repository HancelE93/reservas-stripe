<div align="center">

# SportHub — Plataforma de Reservas & Pagos con Stripe (Web + Móvil)

**Ecosistema Full-Stack & Mobile para reserva de canchas y espacios en tiempo real, con bloqueo anti-duplicados en PostgreSQL, Stripe Checkout, Webhooks firmados y reembolsos automáticos.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![React Native](https://img.shields.io/badge/React_Native-Expo-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout_%26_Refunds-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

### Demo en Vivo (Vercel)

- **Aplicación Web:** https://sporthub-web-drab.vercel.app
- **API REST (Health Check):** https://reservas-stripe-api.vercel.app/api/health

</div>

---

## Descripción General

**SportHub** es un monorepo compuesto por **API REST (`backend/`)**, **Aplicación Web (`frontend/`)** y **App Móvil nativa (`mobile/`)** compartiendo una única base de datos PostgreSQL en Supabase. Está diseñado con prácticas de ingeniería orientadas a producción:

- **Cálculo de precios 100% en servidor:** El cliente nunca envía montos; el backend calcula el total en centavos (`pricePerHourCents × horas`) dentro de una transacción.
- **Prevención de doble reserva (Concurrencia):** Transacciones atómicas en PostgreSQL (`prisma.$transaction`) que validan solapamiento de horarios y bloquean el turno en estado `PENDING` durante 15 minutos mientras se completa el checkout.
- **Webhooks firmados e idempotentes:** La reserva pasa a `CONFIRMED` tras verificar la firma criptográfica `stripe-signature` en `POST /api/webhooks/stripe`, evitando registros duplicados si Stripe reintenta el evento.
- **Cancelación con Reembolso automático (`Refund`):** Al cancelar una reserva `CONFIRMED` desde Web o Móvil, el backend ejecuta `stripe.refunds.create()`, marca el pago como `REFUNDED` y libera el horario al instante.
- **Flujo Móvil con Deep Linking:** La app en Expo abre Stripe Checkout en navegador seguro (`openAuthSessionAsync`), confirma el pago y retorna automáticamente a la pestaña de Reservas.
- **Experiencia Zero-Friction:** Botón **Demo 1-Clic**, tarjeta de prueba Stripe copiable, **Modo Claro / Oscuro** persistente y diseño **Mobile-First**.

---

## Flujo de Reserva, Pago y Reembolso

```mermaid
sequenceDiagram
    actor U as Usuario (Web o Móvil)
    participant API as Backend (Express + Prisma)
    participant DB as PostgreSQL (Supabase)
    participant S as Stripe (Checkout & Refunds)

    U->>API: POST /api/bookings/checkout (spaceId, date, startHour, endHour)
    API->>DB: Transacción: validar disponibilidad y crear Booking (PENDING, +15m)
    DB-->>API: Booking creado + totalCents
    API->>S: stripe.checkout.sessions.create()
    S-->>API: checkoutUrl
    API-->>U: Redirige a Stripe Checkout
    U->>S: Completa pago (4242 4242...)
    S->>API: Webhook checkout.session.completed (o callback móvil)
    API->>DB: Transacción idempotente: Booking -> CONFIRMED + crea Payment
    opt Cancelación de reserva confirmada
        U->>API: PATCH /api/bookings/:id/cancel
        API->>S: stripe.refunds.create(payment_intent)
        API->>DB: Booking -> CANCELLED, Payment -> REFUNDED (libera horario)
    end
```

---

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Web (`frontend/`)** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons |
| **Móvil (`mobile/`)** | React Native, Expo, TypeScript, React Navigation (Bottom Tabs + Stack), `expo-web-browser`, `expo-linking`, AsyncStorage |
| **Backend (`backend/`)** | Node.js, Express, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Vercel Serverless |
| **Base de Datos** | PostgreSQL (Supabase), Prisma ORM (`User`, `Space`, `Booking`, `Payment`) |
| **Pagos** | Stripe SDK (`checkout.sessions`, `webhooks.constructEvent`, `refunds.create`) |

---

## Estructura del Monorepo

```text
reservas-stripe/
├── backend/
│   ├── api/index.ts             # Entry point para Vercel Serverless
│   ├── prisma/
│   │   ├── migrations/          # Migraciones SQL versionadas
│   │   ├── schema.prisma        # Modelos User, Space, Booking, Payment
│   │   └── seed.ts              # Usuarios demo/admin y 8 espacios reales
│   └── src/
│       ├── config/env.ts        # Validación estricta de variables de entorno con Zod
│       ├── lib/                 # Clientes singleton de Prisma y Stripe
│       ├── middlewares/         # Auth JWT, rol ADMIN y manejo centralizado de errores
│       └── modules/
│           ├── auth/            # Registro, login, perfil (/me) y login demo
│           ├── spaces/          # Catálogo, filtros y disponibilidad por fecha/hora
│           ├── bookings/        # Checkout, callback móvil, cancelación + refund
│           └── webhooks/        # Receptor raw-body para eventos firmados de Stripe
├── frontend/
│   ├── vercel.json              # Rewrite SPA para React Router
│   └── src/
│       ├── components/          # Navbar responsive, DemoBanner copiable, Footer
│       ├── context/             # AuthContext (JWT) y ThemeContext (Light/Dark)
│       ├── lib/                 # Cliente HTTP (apiRequest) y formateadores
│       └── pages/               # Home, SpaceDetail, Login, MyBookings, Success, Cancel
└── mobile/
    ├── app.json                 # Configuración Expo y scheme "sporthub://"
    ├── App.tsx                  # Bottom Tabs (Explorar, Reservas, Cuenta) + Stack
    └── src/
        ├── context/             # AuthContext (AsyncStorage) y ThemeContext
        ├── lib/                 # Cliente HTTP y utilidades de fechas
        └── screens/             # ExploreScreen, SpaceDetailScreen, BookingsScreen, AccountScreen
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
| `GET` | `/api/bookings/mobile-callback` | Firma Stripe | Retorno de Stripe Checkout para app móvil |
| `PATCH` | `/api/bookings/:id/cancel` | JWT | Cancelar reserva (`PENDING` o `CONFIRMED` con refund) |
| `POST` | `/api/webhooks/stripe` | Firma | Webhook de Stripe (`checkout.session.completed` / `expired`) |

---

## Instalación y Uso Local

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/HancelE93/reservas-stripe.git
cd reservas-stripe

cd backend && npm install
cd ../frontend && npm install
cd ../mobile && npm install
```

### 2. Configurar variables de entorno

* **`backend/.env`** (basado en `backend/.env.example`):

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

* **`mobile/.env`** (basado en `mobile/.env.example`):

```env
# En emulador/web usa localhost; en celular físico usa la IP de tu PC o tu URL de Vercel
EXPO_PUBLIC_API_URL=http://192.168.1.X:4000/api
```

### 3. Migrar base de datos y cargar datos iniciales

```bash
cd backend
npx prisma migrate dev
npm run prisma:seed
```

### 4. Ejecutar Backend, Web y Móvil

```bash
# Terminal 1 — Backend (http://localhost:4000)
cd backend && npm run dev

# Terminal 2 — Web (http://localhost:5173)
cd frontend && npm run dev

# Terminal 3 — App Móvil (escanear QR con Expo Go)
cd mobile && npx expo start
```

---

## Despliegue en Vercel (Backend + Web)

- **Frontend en producción:** https://sporthub-web-drab.vercel.app
- **Backend API en producción:** https://reservas-stripe-api.vercel.app

El repositorio está preparado para desplegarse completo en **Vercel** creando dos proyectos desde el mismo repo:

1. **Backend (`Root Directory: backend`):** Configurar `NODE_ENV=production`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` y `FRONTEND_URL`.
2. **Frontend (`Root Directory: frontend`):** Configurar `VITE_API_URL=https://reservas-stripe-api.vercel.app/api`.
3. **Stripe Webhook:** Registrar `https://reservas-stripe-api.vercel.app/api/webhooks/stripe` en Stripe Dashboard escuchando `checkout.session.completed` y `checkout.session.expired`.

---

## Credenciales y Tarjeta de Prueba (Sandbox)

- **Acceso rápido:** Botón **Demo 1-Clic** (`demo@sporthub.dev` / `Demo1234!`).
- **Tarjeta de prueba Stripe:** `4242 4242 4242 4242` • **Exp:** cualquier fecha futura (ej. `12/30`) • **CVC:** `123`.
