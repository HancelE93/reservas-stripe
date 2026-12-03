import { NextFunction, Request, Response } from 'express';
import { createBookingSchema } from './bookings.schema';
import * as bookingsService from './bookings.service';

export async function createCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createBookingSchema.parse(req.body);
    const input = {
      ...parsed,
      platform:
        req.body?.platform ?? (!req.get('origin') ? 'mobile' : parsed.platform),
    };
    const host = req.get('host');
    const serverBaseUrl = host ? `${req.protocol}://${host}` : undefined;
    const result = await bookingsService.createBookingAndCheckout(
      req.user!.userId,
      req.user!.email,
      input,
      serverBaseUrl
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function myBookings(req: Request, res: Response, next: NextFunction) {
  try {
    const bookings = await bookingsService.getUserBookings(req.user!.userId);
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function getBySession(req: Request, res: Response, next: NextFunction) {
  try {
    const booking = await bookingsService.getBookingBySession(
      String(req.params.sessionId),
      req.user!.userId
    );
    res.json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const booking = await bookingsService.cancelPendingBooking(
      String(req.params.id),
      req.user!.userId
    );
    res.json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function mobileCallback(req: Request, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const sessionId =
      typeof req.query.session_id === 'string' ? req.query.session_id : undefined;
    const bookingId =
      typeof req.query.booking_id === 'string' ? req.query.booking_id : undefined;

    const result = await bookingsService.handleMobileStripeCallback({
      status,
      sessionId,
      bookingId,
    });

    const title = result.confirmed
      ? '¡Reserva Confirmada!'
      : result.cancelled
        ? 'Pago Cancelado'
        : 'Pago Procesado';
    const message = result.confirmed
      ? `Tu ticket ${result.bookingCode ?? ''} ya está confirmado. Cierra esta ventana (X) para volver a SportHub.`
      : result.cancelled
        ? 'No se realizó ningún cargo y el horario fue liberado. Cierra esta ventana para volver a SportHub.'
        : 'Cierra esta ventana para volver a SportHub.';
    const accent = result.confirmed ? '#10B981' : '#A1A1AA';

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} — SportHub</title>
    <style>
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #09090B; color: #FAFAFA; display: flex; min-height: 100vh; align-items: center; justify-content: center; padding: 24px; }
      .card { max-width: 380px; width: 100%; background: #18181B; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 32px 24px; text-align: center; }
      .badge { display: inline-block; padding: 8px 14px; border-radius: 999px; background: rgba(16,185,129,0.12); color: ${accent}; font-weight: 700; font-size: 13px; margin-bottom: 14px; }
      h1 { margin: 0 0 10px; font-size: 22px; }
      p { margin: 0; color: #A1A1AA; font-size: 14px; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="badge">SportHub • Stripe Sandbox</div>
      <h1>${title}</h1>
      <p>${message}</p>
    </div>
  </body>
</html>`);
  } catch (err) {
    next(err);
  }
}
