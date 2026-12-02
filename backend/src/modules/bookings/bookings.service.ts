import crypto from 'node:crypto';
import { BookingStatus } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';
import { stripe } from '../../lib/stripe';
import { AppError } from '../../middlewares/error.middleware';
import { CreateBookingInput } from './bookings.schema';

function generateBookingCode(): string {
  return `SH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export async function createBookingAndCheckout(
  userId: string,
  userEmail: string,
  input: CreateBookingInput
) {
  if (!stripe) {
    throw new AppError(
      'Stripe no está configurado. Agrega STRIPE_SECRET_KEY en backend/.env',
      503
    );
  }

  const { booking, space } = await prisma.$transaction(async (tx) => {
    const space = await tx.space.findUnique({ where: { id: input.spaceId } });
    if (!space || !space.isActive) {
      throw new AppError('Espacio no encontrado', 404);
    }

    const now = new Date();
    const conflict = await tx.booking.findFirst({
      where: {
        spaceId: input.spaceId,
        date: input.date,
        AND: [
          { startHour: { lt: input.endHour } },
          { endHour: { gt: input.startHour } },
        ],
        OR: [
          { status: BookingStatus.CONFIRMED },
          {
            status: BookingStatus.PENDING,
            expiresAt: { gt: now },
          },
        ],
      },
    });

    if (conflict) {
      throw new AppError('El horario seleccionado ya no está disponible', 409);
    }

    const hours = input.endHour - input.startHour;
    const totalCents = hours * space.pricePerHourCents;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const booking = await tx.booking.create({
      data: {
        bookingCode: generateBookingCode(),
        userId,
        spaceId: space.id,
        date: input.date,
        startHour: input.startHour,
        endHour: input.endHour,
        totalCents,
        status: BookingStatus.PENDING,
        expiresAt,
      },
    });

    return { booking, space };
  });

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: userEmail,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: booking.totalCents,
          product_data: {
            name: space.name,
            description: `Reserva ${booking.bookingCode} • ${booking.date} (${String(
              booking.startHour
            ).padStart(2, '0')}:00 - ${String(booking.endHour).padStart(2, '0')}:00)`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      bookingId: booking.id,
      bookingCode: booking.bookingCode,
      userId,
    },
    success_url: `${env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.FRONTEND_URL}/checkout/cancel?booking_id=${booking.id}`,
  });

  const updatedBooking = await prisma.booking.update({
    where: { id: booking.id },
    data: { stripeSessionId: session.id },
    include: { space: true },
  });

  return {
    booking: updatedBooking,
    checkoutUrl: session.url,
  };
}

export async function getUserBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      space: true,
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getBookingBySession(sessionId: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { stripeSessionId: sessionId },
    include: {
      space: true,
      payment: true,
    },
  });

  if (!booking || booking.userId !== userId) {
    throw new AppError('Reserva no encontrada', 404);
  }

  return booking;
}

export async function cancelPendingBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.userId !== userId) {
    throw new AppError('Reserva no encontrada', 404);
  }

  if (booking.status !== BookingStatus.PENDING) {
    return booking;
  }

  return prisma.booking.update({
    where: { id: bookingId },
    data: { status: BookingStatus.CANCELLED },
  });
}
