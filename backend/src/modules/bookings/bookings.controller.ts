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
    const rawReturnUrl =
      typeof req.query.return_url === 'string' ? req.query.return_url : '';
    const safeReturnUrl =
      rawReturnUrl.startsWith('exp://') ||
      rawReturnUrl.startsWith('exps://') ||
      rawReturnUrl.startsWith('sporthub://')
        ? rawReturnUrl
        : 'sporthub://checkout-done';
    const isAndroid = /android/i.test(req.get('user-agent') ?? '');
    const buttonReturnUrl =
      isAndroid && safeReturnUrl.startsWith('exp://')
        ? `intent://${safeReturnUrl.slice('exp://'.length)}#Intent;scheme=exp;package=host.exp.exponent;end`
        : safeReturnUrl;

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
      ? `Tu ticket ${result.bookingCode ?? ''} ya está confirmado y guardado en tu cuenta.`
      : result.cancelled
        ? 'No se realizó ningún cargo y el horario fue liberado automáticamente.'
        : 'Tu operación fue procesada.';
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
      .card { position: relative; max-width: 380px; width: 100%; background: #18181B; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 36px 24px 28px; text-align: center; }
      .close-x { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border-radius: 999px; background: rgba(255,255,255,0.08); color: #E4E4E7; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 16px; font-weight: 700; }
      .badge { display: inline-block; padding: 8px 14px; border-radius: 999px; background: rgba(16,185,129,0.12); color: ${accent}; font-weight: 700; font-size: 13px; margin-bottom: 14px; }
      h1 { margin: 0 0 10px; font-size: 22px; }
      p { margin: 0 0 24px; color: #A1A1AA; font-size: 14px; line-height: 1.5; }
      .btn { display: block; width: 100%; box-sizing: border-box; padding: 14px 20px; border-radius: 14px; background: #10B981; color: #09090B; font-weight: 800; font-size: 15px; text-decoration: none; }
      .hint { margin-top: 14px; font-size: 12px; color: #71717A; }
    </style>
  </head>
  <body>
    <div class="card">
      <a class="close-x" href="${buttonReturnUrl}" aria-label="Cerrar">✕</a>
      <div class="badge">SportHub • Stripe Sandbox</div>
      <h1>${title}</h1>
      <p>${message}</p>
      <a class="btn" href="${buttonReturnUrl}">Volver a SportHub</a>
      <div class="hint">Si no regresa solo, toca la X arriba a la izquierda.</div>
    </div>
  </body>
</html>`);
  } catch (err) {
    next(err);
  }
}
