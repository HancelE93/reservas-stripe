# SportHub — Plataforma de Reservas con Stripe

Plataforma Full-Stack para la reserva de espacios y canchas deportivas con disponibilidad en tiempo real, pasarela de pagos con Stripe Checkout (Sandbox) y confirmación automática mediante Webhooks firmados.

## Estructura del proyecto

```text
reservas-stripe/
├── backend/    # API REST (Node.js, Express, TypeScript, Prisma, PostgreSQL, Stripe)
└── frontend/   # SPA (React, TypeScript, Tailwind CSS)
```

## Flujo de pago (Stripe + Webhook)

1. El usuario selecciona un espacio, fecha y bloque horario disponible.
2. El backend valida disponibilidad en PostgreSQL, crea la reserva en estado `PENDING` y genera una sesión de **Stripe Checkout**.
3. El usuario completa el pago en Stripe Sandbox.
4. Stripe envía un evento firmado a `POST /api/webhooks/stripe`.
5. El backend verifica la firma criptográfica, marca la reserva como `CONFIRMED` y registra el pago de forma idempotente.
