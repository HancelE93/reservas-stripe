import { BookingStatus, PaymentStatus } from '@prisma/client';
import { Request, Response } from 'express';
import Stripe from 'stripe';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';
import { stripe } from '../../lib/stripe';

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId) return;

  const paymentIntentId =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.id;

  await prisma.$transaction(async (tx) => {
    // Idempotencia: si Stripe reintenta el webhook, no duplicamos el pago
    const existingPayment = await tx.payment.findUnique({
      where: { stripePaymentIntentId: paymentIntentId },
    });
    if (existingPayment) return;

    const booking = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return;

    await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CONFIRMED,
        expiresAt: null,
      },
    });

    await tx.payment.create({
      data: {
        bookingId,
        amountCents: session.amount_total ?? booking.totalCents,
        currency: session.currency ?? 'usd',
        stripePaymentIntentId: paymentIntentId,
        status: PaymentStatus.SUCCEEDED,
      },
    });
  });
}

async function handleCheckoutExpired(session: Stripe.Checkout.Session) {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId) return;

  await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: BookingStatus.PENDING,
    },
    data: {
      status: BookingStatus.EXPIRED,
    },
  });
}

export async function stripeWebhookHandler(req: Request, res: Response): Promise<void> {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    res.status(503).json({ error: 'Stripe webhook no configurado' });
    return;
  }

  const signature = req.headers['stripe-signature'];
  if (!signature || typeof signature !== 'string') {
    res.status(400).json({ error: 'Falta cabecera stripe-signature' });
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Firma inválida';
    res.status(400).json({ error: `Webhook Error: ${message}` });
    return;
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case 'checkout.session.expired':
        await handleCheckoutExpired(event.data.object as Stripe.Checkout.Session);
        break;
      default:
        break;
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Error procesando webhook de Stripe:', err);
    res.status(500).json({ error: 'Error interno procesando webhook' });
  }
}
